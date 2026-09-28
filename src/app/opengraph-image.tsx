import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

export const alt = 'OpinionPoll - free opinion polls for teams and organizations';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OpenGraphImage() {
  const mark = await readFile(join(process.cwd(), 'public/brand/opinionpoll-mark.png'));
  const markData = `data:image/png;base64,${mark.toString('base64')}`;

  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '64px', backgroundColor: '#111713', color: '#f6f8f6', fontFamily: 'Arial, sans-serif' }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', width: '650px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '54px' }}>
          {/* ImageResponse needs a native embedded image to reuse the exact public brand mark. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={markData} width={56} height={56} alt="" style={{ width: 56, height: 56 }} />
          <span style={{ fontSize: '32px', fontWeight: 700, letterSpacing: '-1px' }}>OpinionPoll</span>
        </div>
        <div style={{ color: '#9ed9b4', fontSize: '21px', fontWeight: 700, letterSpacing: '3px', textTransform: 'uppercase' }}>Free opinion polls for organizations</div>
        <div style={{ marginTop: '20px', maxWidth: '620px', fontSize: '60px', fontWeight: 700, lineHeight: 1.05, letterSpacing: '-3px' }}>Make better decisions together.</div>
        <div style={{ marginTop: '28px', color: '#c3cec5', fontSize: '22px' }}>Ask clearly. Hear every perspective. Move forward.</div>
      </div>
      <div style={{ width: '330px', height: '360px', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '32px', borderRadius: '26px', backgroundColor: '#f3f6f2', color: '#18221b' }}>
        <div style={{ fontSize: '15px', fontWeight: 700, color: '#2a7550', letterSpacing: '2px', textTransform: 'uppercase' }}>Team pulse</div>
        <div style={{ marginTop: '16px', fontSize: '27px', fontWeight: 700, lineHeight: 1.18 }}>What should we focus on next?</div>
        {[
          ['Improve onboarding', '49%', '#2a7550'],
          ['Add integrations', '32%', '#74b78c'],
          ['Refresh reporting', '19%', '#b4d6bd'],
        ].map(([label, value, fill]) => <div key={label} style={{ display: 'flex', flexDirection: 'column', marginTop: '25px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}><span>{label}</span><span>{value}</span></div>
          <div style={{ display: 'flex', height: '8px', marginTop: '8px', borderRadius: '8px', backgroundColor: '#e2e9e1' }}><div style={{ display: 'flex', width: value, height: '8px', borderRadius: '8px', backgroundColor: fill }} /></div>
        </div>)}
      </div>
      <div style={{ display: 'flex', position: 'absolute', right: '64px', bottom: '28px', color: '#aab8ac', fontSize: '16px' }}>opinionpoll.pk</div>
    </div>,
    { ...size },
  );
}
