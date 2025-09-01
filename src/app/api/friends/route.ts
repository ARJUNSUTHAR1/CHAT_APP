import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { isValidEmail } from '@/lib/utils';
import { db } from '@/lib/db';

// GET friends list
export async function GET(req: NextRequest) {
  try {
    const session = await auth;

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = Number(session.user.id);
    const status = req.nextUrl.searchParams.get('status') || 'accepted';

    const friends = await db.friendship.findMany({
      where: {
        userId,
        status,
      },
      include: {
        friend: {
          select: {
            id: true,
            email: true,
            name: true,
            avatarUrl: true,
            lastOnline: true,
          },
        },
      },
      orderBy: {
        friend: {
          name: 'asc',
        },
      },
    });

    const response = friends.map(f => ({
      ...f.friend,
      status: f.status,
      friendship_created_at: f.createdAt,
    }));

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching friends:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST - Add friend
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    console.log(session,"session");

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = Number(session.user.id);
    const { email } = await req.json();

    if (!email || !isValidEmail(email)) {
      return NextResponse.json({ error: 'Valid email is required' }, { status: 400 });
    }

    const friend = await db.user.findUnique({ where: { email } });

    if (!friend) {
      // Send invite logic (e.g., via email service) — omitted
      return NextResponse.json({ message: 'Invitation sent to user', invited: true }, { status: 200 });
    }

    const friendId = friend.id;

    if (userId === friendId) {
      return NextResponse.json({ error: 'Cannot add yourself as a friend' }, { status: 400 });
    }

    const existing = await db.friendship.findFirst({
      where: {
        OR: [
          { userId, friendId },
          { userId: friendId, friendId: userId },
        ],
      },
    });

    if (existing) {
      return NextResponse.json({ error: `Friend request already ${existing.status}` }, { status: 409 });
    }

    const created = await db.friendship.create({
      data: {
        userId,
        friendId,
        status: 'pending',
      },
    });

    return NextResponse.json({
      id: created.id,
      friend: {
        id: friend.id,
        email: friend.email,
        name: friend.name,
        avatar_url: friend.avatarUrl,
      },
      status: 'pending',
    }, { status: 201 });

  } catch (error) {
    console.error('Error adding friend:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
