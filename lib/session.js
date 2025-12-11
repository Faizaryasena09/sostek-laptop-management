// lib/session.js
import { unsealData, sealData } from 'iron-session';
import { cookies, headers } from 'next/headers';
import { parse } from 'cookie';

export const sessionOptions = {
  password: process.env.SECRET_COOKIE_PASSWORD || 'complex_password_at_least_32_characters_long',
  cookieName: 'sostek-laptop-session',
  cookieOptions: {
    secure: process.env.NODE_ENV === 'production',
  },
};

export async function getSession() {
    // In Next.js 16+, headers() and cookies() are async.
    const headerList = await headers();
    const cookieHeader = headerList.get('cookie');
    let session = {};

    if (cookieHeader) {
        const parsedCookies = parse(cookieHeader);
        const sessionCookie = parsedCookies[sessionOptions.cookieName];
        if(sessionCookie){
            try {
                session = await unsealData(sessionCookie, { password: sessionOptions.password });
            } catch (error) {
                // Ignore invalid or malformed cookies
                console.error("Iron-session unseal error:", error);
            }
        }
    }

    session.save = async function() {
        const sealed = await sealData(this, { password: sessionOptions.password });
        // In Next.js 16+, headers() and cookies() are async.
        const cookieStore = await cookies();
        cookieStore.set(sessionOptions.cookieName, sealed, sessionOptions.cookieOptions);
    };

    session.destroy = async function() {
        // In Next.js 16+, headers() and cookies() are async.
        const cookieStore = await cookies();
        cookieStore.delete(sessionOptions.cookieName);
    };

    return session;
}