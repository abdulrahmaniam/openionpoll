import { serveMarketingPage } from '@/lib/marketing';

export async function GET() {
  return serveMarketingPage('waitlist');
}
