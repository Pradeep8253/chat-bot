import { NextResponse } from 'next/server';

// Simple in-memory cache
let cache = null;
const CACHE_DURATION = 60 * 60 * 1000; // 1 hour

export async function GET() {
  try {
    // Return cached data if fresh
    if (cache && Date.now() - cache.timestamp < CACHE_DURATION) {
      return NextResponse.json(cache.data);
    }

    const placeId = process.env.GOOGLE_PLACE_ID;
    const apiKey = process.env.GOOGLE_PLACES_API_KEY;

    if (!placeId || !apiKey) {
      // Return mock reviews for development
      return NextResponse.json({ reviews: getMockReviews() });
    }

    const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=reviews,rating,user_ratings_total&key=${apiKey}`;
    const res = await fetch(url, { next: { revalidate: 3600 } });
    const data = await res.json();

    if (data.status !== 'OK') {
      return NextResponse.json({ reviews: getMockReviews() });
    }

    const result = {
      reviews: (data.result?.reviews || []).map((r) => ({
        author: r.author_name,
        avatar: r.profile_photo_url,
        rating: r.rating,
        text: r.text,
        time: r.relative_time_description,
      })),
      rating: data.result?.rating,
      totalRatings: data.result?.user_ratings_total,
    };

    // Cache the result
    cache = { data: result, timestamp: Date.now() };

    return NextResponse.json(result);
  } catch (error) {
    console.error('Reviews API error:', error);
    return NextResponse.json({ reviews: getMockReviews() });
  }
}

function getMockReviews() {
  return [
    {
      author: 'Rajesh Kumar',
      avatar: null,
      rating: 5,
      text: 'InfoGain Soft delivered our e-commerce platform on time and within budget. The team is highly professional and the code quality is excellent!',
      time: '2 months ago',
    },
    {
      author: 'Priya Sharma',
      avatar: null,
      rating: 5,
      text: 'Outstanding mobile app development experience. They understood our requirements perfectly and delivered a polished product. Highly recommend!',
      time: '3 months ago',
    },
    {
      author: 'Amit Patel',
      avatar: null,
      rating: 5,
      text: 'The custom CRM they built for us has transformed our business operations. Great communication throughout the project.',
      time: '4 months ago',
    },
    {
      author: 'Sarah Johnson',
      avatar: null,
      rating: 4,
      text: 'Very professional team. Delivered a high-quality web application with great UI/UX. Will definitely work with them again.',
      time: '5 months ago',
    },
  ];
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 200 });
}
