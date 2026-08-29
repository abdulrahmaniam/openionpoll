import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { NextResponse } from 'next/server';

const PUBLIC_DIR = join(process.cwd(), 'public');

export async function serveMarketingPage(fileName: string, allowHtmlSuffix = false) {
  const safe = fileName.replace(/\.\.?\//g, '').replace(/^\/+/, '');
  let target = safe.endsWith('.html') ? safe : `${safe}.html`;

  if (!allowHtmlSuffix && safe.endsWith('.html')) {
    target = safe.slice(0, -5);
    return NextResponse.redirect(new URL(`/${target}`, 'relative'), 308);
  }

  try {
    const html = await readFile(join(PUBLIC_DIR, target), 'utf-8');
    return new NextResponse(html, {
      status: 200,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
  } catch {
    const notFound = await readFile(join(PUBLIC_DIR, '404.html'), 'utf-8').catch(() => 'Not Found');
    return new NextResponse(notFound, {
      status: 404,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
  }
}
