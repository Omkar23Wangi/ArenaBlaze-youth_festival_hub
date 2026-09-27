import { pgTable, serial, text, varchar, timestamp, boolean, integer, jsonb } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  phoneNumber: varchar('phone_number', { length: 50 }).notNull(),
  address: text('address').notNull(),
  city: varchar('city', { length: 100 }).notNull(),
  state: varchar('state', { length: 100 }).notNull(),
  pincode: varchar('pincode', { length: 20 }).notNull(),
  dob: timestamp('dob').notNull(),
  gender: varchar('gender', { length: 50 }).notNull(),
  profileImage: text('profile_image'),
  password: text('password').notNull(),
  isBlocked: boolean('is_blocked').default(false).notNull(),
  blockedUntil: timestamp('blocked_until'),
  resetPasswordOtp: varchar('reset_password_otp', { length: 10 }),
  resetPasswordOtpExpires: timestamp('reset_password_otp_expires'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const admins = pgTable('admins', {
  id: serial('id').primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  password: text('password').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const events = pgTable('events', {
  id: varchar('id', { length: 255 }).primaryKey(),
  name: text('name').notNull(),
  category: varchar('category', { length: 100 }).notNull(),
  participationType: varchar('participation_type', { length: 50 }).notNull(),
  maxParticipants: integer('max_participants').notNull(),
  minParticipants: integer('min_participants').notNull(),
  description: text('description').notNull(),
  history: text('history').default(''),
  rules: jsonb('rules').default([]).notNull(),
  image: text('image').default(''),
  requiredFields: jsonb('required_fields').default(['name', 'age', 'phoneNumber', 'rollNumber', 'department']).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const eventSettings = pgTable('event_settings', {
  id: serial('id').primaryKey(),
  eventId: varchar('event_id', { length: 255 }).notNull().unique().references(() => events.id, { onDelete: 'cascade' }),
  isActive: boolean('is_active').default(false).notNull(),
  eventDate: timestamp('event_date'),
  lastDateForRegistration: timestamp('last_date_for_registration'),
  place: text('place'),
  registrationFee: varchar('registration_fee', { length: 100 }),
  allowedParticipationType: varchar('allowed_participation_type', { length: 50 }).default(''),
  soloFee: varchar('solo_fee', { length: 100 }),
  groupFee: varchar('group_fee', { length: 100 }),
  winningPrizes: jsonb('winning_prizes').default([]).notNull(),
  totalSeats: integer('total_seats'),
  availableSeats: integer('available_seats'),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});


export const eventRequests = pgTable('event_requests', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  userName: text('user_name').notNull(),
  eventId: varchar('event_id', { length: 255 }).notNull(),
  eventName: text('event_name').notNull(),
  eventDate: timestamp('event_date').notNull(),
  place: text('place').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const payments = pgTable('payments', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  userName: text('user_name').notNull(),
  eventId: varchar('event_id', { length: 255 }).notNull(),
  eventName: text('event_name').notNull(),
  amount: integer('amount').notNull(),
  currency: varchar('currency', { length: 10 }).default('INR').notNull(),
  razorpayOrderId: varchar('razorpay_order_id', { length: 255 }).notNull(),
  razorpayPaymentId: varchar('razorpay_payment_id', { length: 255 }),
  razorpaySignature: text('razorpay_signature'),
  method: varchar('method', { length: 50 }),
  bank: varchar('bank', { length: 100 }),
  status: varchar('status', { length: 50 }).default('Created').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const eventRegistrations = pgTable('event_registrations', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  userName: text('user_name').notNull(),
  eventName: text('event_name').notNull(),
  eventType: text('event_type').notNull(),
  participationType: varchar('participation_type', { length: 50 }).notNull(),
  participants: jsonb('participants').notNull(),
  status: varchar('status', { length: 50 }).default('Pending').notNull(),
  scheduledDate: timestamp('scheduled_date'),
  reportingTime: varchar('reporting_time', { length: 50 }),
  scheduledTime: varchar('scheduled_time', { length: 50 }),
  venue: text('venue'),
  paymentId: integer('payment_id').references(() => payments.id, { onDelete: 'set null' }),
  paymentStatus: varchar('payment_status', { length: 50 }).default('Pending').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const aiAnalysisHistory = pgTable('ai_analysis_history', {
  id: serial('id').primaryKey(),
  headline: text('headline').notNull(),
  overallScore: integer('overall_score').notNull(),
  scoreLabel: varchar('score_label', { length: 20 }).notNull(),
  analysisJson: jsonb('analysis_json').notNull(),
  dataSnapshotJson: jsonb('data_snapshot_json'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

