import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

export const validationMiddleware = (schema: z.ZodSchema) => {
  return async (request: NextRequest) => {
    try {
      const body = await request.json();
      const validated = schema.parse(body);
      const requestWithData = request as any;
      requestWithData.validatedData = validated;
      return requestWithData;
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        const formattedErrors = error.errors.map((err) => ({
          path: err.path.join('.'),
          message: err.message,
        }));
        return NextResponse.json({ errors: formattedErrors }, { status: 400 });
      }
      return NextResponse.json({ message: 'Invalid request body' }, { status: 400 });
    }
  };
};

// Validation schemas
export const createUserSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['admin', 'agent']),
  phoneNumber: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
});

export const createLeadSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email'),
  phoneNumber: z.string().min(10, 'Invalid phone number'),
  propertyInterest: z.string().min(2, 'Property interest is required'),
  budget: z.number().min(0, 'Budget must be positive'),
  source: z.enum(['facebook', 'walk-in', 'website', 'referral', 'other']).optional(),
  city: z.string().optional(),
  propertyType: z.string().optional(),
  notes: z.string().optional(),
});

export const updateLeadSchema = z.object({
  name: z.string().optional(),
  email: z.string().email().optional(),
  phoneNumber: z.string().optional(),
  propertyInterest: z.string().optional(),
  budget: z.number().optional(),
  status: z.enum(['new', 'contacted', 'in-progress', 'qualified', 'closed', 'rejected']).optional(),
  notes: z.string().optional(),
  assignedTo: z.string().optional(),
});

export const assignLeadSchema = z.object({
  agentId: z.string().min(1, 'Agent ID is required'),
});

export const createFollowUpSchema = z.object({
  scheduledDate: z.string().datetime('Invalid date format'),
  notes: z.string().optional(),
});
