import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';

// GET /api/call - Fetch call history
export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = parseInt(session.user.id);
    const friendId = req.nextUrl.searchParams.get('friendId');
    const limit = parseInt(req.nextUrl.searchParams.get('limit') || '20');

    const whereClause: any = {
      OR: [
        { callerId: userId },
        { receiverId: userId }
      ]
    };

    if (friendId) {
      const friendIdNum = parseInt(friendId);
      whereClause.AND = {
        OR: [
          { callerId: friendIdNum },
          { receiverId: friendIdNum }
        ]
      };
    }

    const callHistory = await db.callHistory.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: {
        caller: {
          select: { name: true, avatarUrl: true }
        },
        receiver: {
          select: { name: true, avatarUrl: true }
        }
      }
    });

    const formatted = callHistory.map((call) => ({
      id: call.id,
      caller_id: call.callerId,
      receiver_id: call.receiverId,
      call_type: call.callType,
      status: call.status,
      start_time: call.startTime,
      end_time: call.endTime,
      created_at: call.createdAt,
      caller_name: call.caller?.name || null,
      caller_avatar: call.caller?.avatarUrl || null,
      receiver_name: call.receiver?.name || null,
      receiver_avatar: call.receiver?.avatarUrl || null
    }));

    return NextResponse.json(formatted);
  } catch (error) {
    console.error('Error fetching call history:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/call - Record a call
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = parseInt(session.user.id);
    const { receiverId, callType, status, startTime, endTime } = await req.json();

    if (!receiverId || !callType || !status) {
      return NextResponse.json(
        { error: 'Receiver ID, call type, and status are required' },
        { status: 400 }
      );
    }

    if (!['audio', 'video'].includes(callType)) {
      return NextResponse.json({ error: 'Invalid call type' }, { status: 400 });
    }

    if (!['missed', 'answered', 'rejected'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    const newCall = await db.callHistory.create({
      data: {
        callerId: userId,
        receiverId: parseInt(receiverId),
        callType,
        status,
        startTime: startTime ? new Date(startTime) : null,
        endTime: endTime ? new Date(endTime) : null
      },
      select: {
        id: true
      }
    });

    return NextResponse.json({ id: newCall.id }, { status: 201 });
  } catch (error) {
    console.error('Error recording call:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
