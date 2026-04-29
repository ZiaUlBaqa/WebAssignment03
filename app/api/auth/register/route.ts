import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/config/database';
import User from '@/models/User';
import { generateToken } from '@/utils/jwt';
import { createUserSchema, loginSchema } from '@/middleware/validation';
import { rateLimitMiddleware } from '@/middleware/rateLimit';

/**
 * POST /api/auth/register
 * Register a new user
 */
export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimitError = rateLimitMiddleware(request);
    if (rateLimitError) return rateLimitError;

    const body = await request.json();

    // Validation
    const validated = createUserSchema.parse(body);

    await connectDB();

    // Check if user already exists
    const existingUser = await User.findOne({ email: validated.email });
    if (existingUser) {
      return NextResponse.json({ message: 'User already exists' }, { status: 400 });
    }

    // Create new user
    const user = await User.create({
      name: validated.name,
      email: validated.email,
      password: validated.password,
      role: validated.role,
      phoneNumber: validated.phoneNumber,
    });

    // Generate token
    const token = generateToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    return NextResponse.json(
      {
        message: 'User registered successfully',
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Registration error:', error);
    if (error.name === 'ValidationError') {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
