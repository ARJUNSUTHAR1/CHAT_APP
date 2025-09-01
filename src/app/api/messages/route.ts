import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';

// GET /api/messages?friendId=123
export async function GET(req: NextRequest) {
  try {
    const session = await auth();

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = parseInt(session.user.id);
    const friendId = parseInt(req.nextUrl.searchParams.get('friendId') || '');

    if (!friendId) {
      return NextResponse.json({ error: 'Friend ID is required' }, { status: 400 });
    }

    // Verify they are friends
    const areFriends = await db.friendship.findFirst({
      where: {
        userId,
        friendId,
        status: 'accepted',
      },
    });

    if (!areFriends) {
      return NextResponse.json({ error: 'Not friends with this user' }, { status: 403 });
    }

    // Fetch messages
    const messages = await db.message.findMany({
      where: {
        OR: [
          { senderId: userId, receiverId: friendId },
          { senderId: friendId, receiverId: userId }
        ]
      },
      orderBy: {
        createdAt: 'asc'
      }
    });

    // Mark all unread messages from friend as read
    await db.message.updateMany({
      where: {
        senderId: friendId,
        receiverId: userId,
        read: false
      },
      data: {
        read: true
      }
    });

    return NextResponse.json(messages);
  } catch (error) {
    console.error('Error fetching messages:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/messages
export async function POST(req: NextRequest) {
  try {
    const session = await auth();

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = parseInt(session.user.id);
    const { receiverId, content } = await req.json();

    if (!receiverId || !content) {
      return NextResponse.json({ error: 'Receiver ID and content are required' }, { status: 400 });
    }

    // Check if they are friends
    const areFriends = await db.friendship.findFirst({
      where: {
        userId,
        friendId: receiverId,
        status: 'accepted'
      }
    });

    if (!areFriends) {
      return NextResponse.json({ error: 'Not friends with this user' }, { status: 403 });
    }

    // Save the message
    const newMessage = await db.message.create({
      data: {
        senderId: userId,
        receiverId,
        content,
        read: false
      }
    });

    return NextResponse.json(newMessage, { status: 201 });
  } catch (error) {
    console.error('Error sending message:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
