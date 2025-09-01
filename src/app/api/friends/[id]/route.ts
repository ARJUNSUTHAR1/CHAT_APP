import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';

// PUT /api/friendships/[id] — Accept/Reject a friend request
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = parseInt(session.user.id);
    const friendId = parseInt(params.id);
    const { status } = await req.json();

    if (!status || !['accepted', 'rejected'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    // Check if incoming friend request exists
    const existingRequest = await db.friendship.findFirst({
      where: {
        userId: friendId,
        friendId: userId,
        status: 'pending'
      }
    });

    if (!existingRequest) {
      return NextResponse.json({ error: 'Friend request not found' }, { status: 404 });
    }

    // Update the incoming request
    await db.friendship.update({
      where: {
        id: existingRequest.id
      },
      data: {
        status,
        updatedAt: new Date()
      }
    });

    // If accepted, ensure reciprocal friendship exists
    if (status === 'accepted') {
      const reciprocal = await db.friendship.findFirst({
        where: {
          userId,
          friendId
        }
      });

      if (!reciprocal) {
        await db.friendship.create({
          data: {
            userId,
            friendId,
            status: 'accepted'
          }
        });
      } else {
        await db.friendship.update({
          where: { id: reciprocal.id },
          data: {
            status: 'accepted',
            updatedAt: new Date()
          }
        });
      }
    }

    // Return updated friend details
    const friend = await db.user.findUnique({
      where: { id: friendId },
      select: {
        id: true,
        name: true,
        email: true,
        avatarUrl: true
      }
    });

    return NextResponse.json({ friend, status });
  } catch (error) {
    console.error('Error updating friend request:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE /api/friendships/[id] — Remove a friendship
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = parseInt(session.user.id);
    const friendId = parseInt(params.id);

    // Delete both directions of the friendship
    await db.friendship.deleteMany({
      where: {
        OR: [
          { userId, friendId },
          { userId: friendId, friendId: userId }
        ]
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting friendship:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
