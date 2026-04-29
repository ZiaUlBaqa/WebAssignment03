import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/config/database';
import User from '@/models/User';
import { generateToken } from '@/utils/jwt';
import { loginSchema } from '@/middleware/validation';
import { rateLimitMiddleware } from '@/middleware/rateLimit';

/**
 * POST /api/auth/login
 * Login user and return JWT token
 */
export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimitError = rateLimitMiddleware(request);
    if (rateLimitError) return rateLimitError;

    const body = await request.json();

    // Validation
    const validated = loginSchema.parse(body);

    await connectDB();

    // Find user by email
    const user = await User.findOne({ email: validated.email }).select('+password');

    if (!user) {
      return NextResponse.json({ message: 'Invalid email or password' }, { status: 401 });
    }

    // Check password
    const isPasswordValid = await user.comparePassword(validated.password);

    if (!isPasswordValid) {
      return NextResponse.json({ message: 'Invalid email or password' }, { status: 401 });
    }

    // Check if user is active
    if (!user.isActive) {
      return NextResponse.json({ message: 'User account is disabled' }, { status: 403 });
    }

    // Generate token
    const token = generateToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    return NextResponse.json(
      {
        message: 'Login successful',
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Login error:', error);
    if (error.name === 'ValidationError') {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
