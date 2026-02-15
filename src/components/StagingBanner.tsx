/**
 * 임시 배포/배포 테스트 중임을 알리는 배너
 * VITE_STAGING_BANNER=true 일 때만 표시 (배포 설정에서 지정)
 * 최종 배포 시 false로 변경하거나 env에서 제거
 */
const SHOW = import.meta.env.VITE_STAGING_BANNER === 'true';

export default function StagingBanner() {
  if (!SHOW) return null;

  return (
    <div
      style={{
        background: 'linear-gradient(90deg, #faad14 0%, #fa8c16 100%)',
        color: '#fff',
        textAlign: 'center',
        padding: '6px 16px',
        fontSize: 13,
        fontWeight: 500,
        boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
      }}
    >
      🚧 임시 배포 버전 (배포 테스트 중) · 포트폴리오용 (업데이트 중)
    </div>
  );
}
