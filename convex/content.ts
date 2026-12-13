import { ConvexError, v } from 'convex/values'
import { mutation, query } from './_generated/server'
import type { Id } from './_generated/dataModel'

const announcementInput = {
  title: v.string(),
  body: v.string(),
  category: v.string(),
  imageStorageId: v.optional(v.id('_storage')),
  attachmentType: v.optional(v.string()),
  isPublished: v.boolean(),
}

export const listPublicAnnouncements = query({
  args: {},
  handler: async (ctx) => {
    const items = await ctx.db
      .query('announcements')
      .withIndex('by_published', (q) => q.eq('isPublished', true))
      .order('desc')
      .take(12)

    return Promise.all(
      items.map(async (item) => ({
        ...item,
        imageUrl: item.imageStorageId ? await ctx.storage.getUrl(item.imageStorageId) : null,
      })),
    )
  },
})

export const listPublicPhotos = query({
  args: {},
  handler: async (ctx) => {
    const photos = await ctx.db
      .query('photos')
      .withIndex('by_published', (q) => q.eq('isPublished', true))
      .order('asc')
      .take(60)

    return Promise.all(
      photos.map(async (photo) => ({ ...photo, url: await ctx.storage.getUrl(photo.storageId) })),
    )
  },
})

/**
 * Lets the admin page ask the server "is the signed-in user an admin?".
 * It never throws and never returns the allow-list itself, so non-admins
 * learn nothing beyond yes/no. Real protection is still `requireAdmin`
 * on every admin query/mutation below.
 */
export const getAdminStatus = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity()
    return { isAdmin: isAdminIdentity(identity) }
  },
})

export const listAdminContent = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx)
    const [announcements, photos] = await Promise.all([
      ctx.db.query('announcements').withIndex('by_updated').order('desc').take(100),
      ctx.db.query('photos').withIndex('by_updated').order('desc').take(100),
    ])

    return {
      announcements: await Promise.all(
        announcements.map(async (announcement) => ({
          ...announcement,
          imageUrl: announcement.imageStorageId
            ? await ctx.storage.getUrl(announcement.imageStorageId)
            : null,
        })),
      ),
      photos: await Promise.all(
        photos.map(async (photo) => ({ ...photo, url: await ctx.storage.getUrl(photo.storageId) })),
      ),
    }
  },
})

export const createAnnouncement = mutation({
  args: announcementInput,
  handler: async (ctx, args) => {
    const identity = await requireAdmin(ctx)
    validateText(args.title, 2, 120, 'title')
    validateText(args.body, 2, 4000, 'body')
    validateText(args.category, 2, 40, 'category')
    if (args.imageStorageId) {
      await validateUpload(ctx, args.imageStorageId, ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
    }
    const now = Date.now()
    return ctx.db.insert('announcements', {
      ...args,
      title: args.title.trim(),
      body: args.body.trim(),
      category: args.category.trim(),
      publishedAt: args.isPublished ? now : undefined,
      createdAt: now,
      updatedAt: now,
      authorEmail: identity.email ?? 'admin',
    })
  },
})

export const updateAnnouncement = mutation({
  args: { id: v.id('announcements'), ...announcementInput },
  handler: async (ctx, args) => {
    await requireAdmin(ctx)
    validateText(args.title, 2, 120, 'title')
    validateText(args.body, 2, 4000, 'body')
    validateText(args.category, 2, 40, 'category')
    if (args.imageStorageId) {
      await validateUpload(ctx, args.imageStorageId, ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
    }
    const current = await ctx.db.get(args.id)
    if (!current) throw new ConvexError('Announcement not found.')
    if (current.imageStorageId && current.imageStorageId !== args.imageStorageId) {
      await ctx.storage.delete(current.imageStorageId)
    }
    await ctx.db.patch(args.id, {
      title: args.title.trim(),
      body: args.body.trim(),
      category: args.category.trim(),
      imageStorageId: args.imageStorageId,
      attachmentType: args.attachmentType,
      isPublished: args.isPublished,
      publishedAt: args.isPublished ? current.publishedAt ?? Date.now() : undefined,
      updatedAt: Date.now(),
    })
  },
})

export const deleteAnnouncement = mutation({
  args: { id: v.id('announcements') },
  handler: async (ctx, args) => {
    await requireAdmin(ctx)
    const announcement = await ctx.db.get(args.id)
    if (!announcement) return
    if (announcement.imageStorageId) await ctx.storage.delete(announcement.imageStorageId)
    await ctx.db.delete(args.id)
  },
})

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx)
    return ctx.storage.generateUploadUrl()
  },
})

export const createPhoto = mutation({
  args: {
    storageId: v.id('_storage'),
    title: v.string(),
    alt: v.string(),
    category: v.string(),
    isPublished: v.boolean(),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx)
    await validateUpload(ctx, args.storageId, ['image/jpeg', 'image/png', 'image/webp'])
    validateText(args.title, 2, 120, 'title')
    validateText(args.alt, 2, 180, 'alt text')
    validateText(args.category, 2, 40, 'category')
    const latest = await ctx.db.query('photos').withIndex('by_updated').order('desc').first()
    const now = Date.now()
    return ctx.db.insert('photos', { ...args, sortOrder: (latest?.sortOrder ?? 0) + 1, createdAt: now, updatedAt: now })
  },
})

export const deletePhoto = mutation({
  args: { id: v.id('photos') },
  handler: async (ctx, args) => {
    await requireAdmin(ctx)
    const photo = await ctx.db.get(args.id)
    if (!photo) return
    await ctx.storage.delete(photo.storageId)
    await ctx.db.delete(args.id)
  },
})

type AdminIdentity = { email?: string; emailVerified?: boolean; subject: string }

/** True only when the user's email is listed in the ADMIN_EMAILS Convex environment variable. */
function isAdminIdentity(identity: AdminIdentity | null): identity is AdminIdentity {
  if (!identity || !identity.email) return false
  // Reject an explicitly unverified email (claim missing = not rejected, so existing Clerk setups keep working).
  if (identity.emailVerified === false) return false
  const allowedEmails = (process.env.ADMIN_EMAILS ?? '')
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean)
  return allowedEmails.includes(identity.email.toLowerCase())
}

async function requireAdmin(ctx: { auth: { getUserIdentity: () => Promise<AdminIdentity | null> } }) {
  const identity = await ctx.auth.getUserIdentity()
  if (!isAdminIdentity(identity)) {
    throw new ConvexError('Admin access required.')
  }
  return identity
}

function validateText(value: string, min: number, max: number, label: string) {
  const trimmed = value.trim()
  if (trimmed.length < min || trimmed.length > max) {
    throw new ConvexError(`${label} must be between ${min} and ${max} characters.`)
  }
}

async function validateUpload(
  ctx: {
    storage: {
      getMetadata: (id: Id<'_storage'>) => Promise<{ contentType?: string; size: number } | null>
      delete: (id: Id<'_storage'>) => Promise<void>
    }
  },
  storageId: Id<'_storage'>,
  allowedTypes: string[],
) {
  const metadata = await ctx.storage.getMetadata(storageId)
  if (!metadata || !metadata.contentType || !allowedTypes.includes(metadata.contentType) || metadata.size > 10 * 1024 * 1024) {
    await ctx.storage.delete(storageId)
    throw new ConvexError('This file type or size is not allowed.')
  }
}
