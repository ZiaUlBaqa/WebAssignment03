import jwt from 'jsonwebtoken';
import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/config/database';
import User from '@/models/User';

export interface JWTPayload {
  userId: string;
  email: string;
  role: 'admin' | 'agent';
}

export async function authMiddleware(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');

    if (!token) {
      return NextResponse.json({ message: 'No token provided' }, { status: 401 });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as JWTPayload;

    await connectDB();
    const user = await User.findById(decoded.userId);

    if (!user || !user.isActive) {
      return NextResponse.json({ message: 'User not found or inactive' }, { status: 401 });
    }

    // Attach user to request
    const requestWithUser = request as any;
    requestWithUser.user = {
      userId: user._id,
      email: user.email,
      role: user.role,
      name: user.name,
    };

    return requestWithUser;
  } catch (error: any) {
    if (error.name === 'TokenExpiredError') {
      return NextResponse.json({ message: 'Token expired' }, { status: 401 });
    }
    return NextResponse.json({ message: 'Invalid token' }, { status: 401 });
  }
}

export function requireRole(allowedRoles: string[]) {
  return (request: any) => {
    if (!request.user || !allowedRoles.includes(request.user.role)) {
      return NextResponse.json({ message: 'Access denied' }, { status: 403 });
    }
  };
}
