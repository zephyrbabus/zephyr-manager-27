import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { isWebGLAvailable } from './webglUtils';

const ROOT = process.cwd();

test('isWebGLAvailable: belge yoksa veya createElement hata verirse false döner', () => {
  assert.equal(isWebGLAvailable(null), false);
  assert.equal(
    isWebGLAvailable({
      createElement: () => {
        throw new Error('DOM unavailable');
      },
    }),
    false
  );
  assert.equal(
    isWebGLAvailable({
      createElement: () => null,
    }),
    false
  );
});

test('isWebGLAvailable: canvas getContext null dönerse veya hata fırlatırsa false döner', () => {
  assert.equal(
    isWebGLAvailable({
      createElement: () => ({
        getContext: () => null,
      }),
    }),
    false
  );

  assert.equal(
    isWebGLAvailable({
      createElement: () => ({
        getContext: () => {
          throw new Error('WebGL context blocked');
        },
      }),
    }),
    false
  );
});

test('isWebGLAvailable: webgl bağlamı açıldığında true döner ve geçici bağlamı kapatır', () => {
  let lost = false;
  const available = isWebGLAvailable({
    createElement: () => ({
      getContext: (kind: string) =>
        kind === 'webgl'
          ? {
              getExtension: (name: string) =>
                name === 'WEBGL_lose_context'
                  ? {
                      loseContext: () => {
                        lost = true;
                      },
                    }
                  : null,
            }
          : null,
    }),
  });
  assert.equal(available, true);
  assert.equal(lost, true);
});

test('isWebGLAvailable: webgl2 mevcutsa ve loseContext hata fırlatsa bile true döner', () => {
  const available = isWebGLAvailable({
    createElement: () => ({
      getContext: (kind: string) =>
        kind === 'webgl2'
          ? {
              getExtension: () => ({
                loseContext: () => {
                  throw new Error('cannot force lose');
                },
              }),
            }
          : null,
    }),
  });
  assert.equal(available, true);
});

test('güvenlik koruyucusu: tüm 3D sahneler güvenli oluşturucu ve context temizliği kullanır', () => {
  const canvasFiles = [
    'src/three/FootballHeroCanvas.tsx',
    'src/three/Manager3DPreviewCanvas.tsx',
    'src/three/Tactics3DPitchCanvas.tsx',
    'src/three/Match3DEngineCanvas.tsx',
    'src/three/GoalReplay3DCanvas.tsx',
  ];

  for (const rel of canvasFiles) {
    const code = readFileSync(join(ROOT, rel), 'utf8');
    assert.ok(
      code.includes('tryCreateStudioRenderer('),
      `${rel} içinde tryCreateStudioRenderer kullanılmalı`
    );
    assert.ok(
      code.includes('isWebGLAvailable('),
      `${rel} içinde isWebGLAvailable kontrolü bulunmalı`
    );
    assert.ok(
      code.includes('disposeStudioRenderer('),
      `${rel} içinde disposeStudioRenderer ile sızıntı önlenmeli`
    );
    assert.ok(
      !/\bcreateStudioRenderer\s*\(/.test(code),
      `${rel} içinde hata fırlatan createStudioRenderer doğrudan çağrılmamalı`
    );
  }
});

test('güvenlik koruyucusu: tüm 3D görünümler yerel ThreeErrorBoundary ile sarmalanır ve 2D rozeti gösterilir', () => {
  const screensWithBoundary = [
    'src/components/screens/SplashAndMenu.tsx',
    'src/components/screens/ManagerSetupScreen.tsx',
    'src/components/screens/TacticsScreen.tsx',
    'src/components/screens/MatchdayAndResult.tsx',
  ];
  for (const rel of screensWithBoundary) {
    const code = readFileSync(join(ROOT, rel), 'utf8');
    assert.ok(
      code.includes('<ThreeErrorBoundary'),
      `${rel} 3D sahneyi ThreeErrorBoundary içine almalı`
    );
  }

  const screensWithBadge = [
    'src/components/screens/ManagerSetupScreen.tsx',
    'src/components/screens/TacticsScreen.tsx',
    'src/components/screens/MatchdayAndResult.tsx',
    'src/three/GoalReplay3DCanvas.tsx',
  ];
  for (const rel of screensWithBadge) {
    const code = readFileSync(join(ROOT, rel), 'utf8');
    assert.ok(
      code.includes('<WebGLFallbackBadge'),
      `${rel} WebGL yoksa 2D bilgi rozeti göstermeli`
    );
  }
});

test('güvenlik koruyucusu: Match3DEngineCanvas WebGL olmadan headless 2D simülasyonu sürdürür ve splash anında geçilir', () => {
  const matchCode = readFileSync(join(ROOT, 'src/three/Match3DEngineCanvas.tsx'), 'utf8');
  assert.ok(
    /let renderer:\s*THREE\.WebGLRenderer \| null/.test(matchCode),
    'Match3DEngineCanvas WebGL yokken renderer=null olarak headless çalışabilmeli'
  );
  assert.ok(
    matchCode.includes('if (renderer)'),
    'Match3DEngineCanvas render çağrısını renderer varlığına göre korumalı'
  );

  const splashCode = readFileSync(join(ROOT, 'src/components/screens/SplashAndMenu.tsx'), 'utf8');
  assert.ok(
    /onPointerDown=\{finish\}/.test(splashCode),
    'SplashScreen dokunma/tıklamada anında menüye geçmeli'
  );
  assert.ok(
    splashCode.includes("window.addEventListener('keydown', onKey)"),
    'SplashScreen klavye tuşuna basınca anında geçmeli'
  );
});

test('güvenlik koruyucusu: AppErrorBoundary WebGL hatalarında otomatik 2D kurtarma yapar ve ses motoru try/catch içerir', () => {
  const errCode = readFileSync(join(ROOT, 'src/components/AppErrorBoundary.tsx'), 'utf8');
  assert.ok(errCode.includes('markWebGLUnavailable('), 'AppErrorBoundary WebGL hatasında markWebGLUnavailable çağırmalı');
  assert.ok(/Error creating WebGL|WebGLRenderer/.test(errCode), 'AppErrorBoundary WebGL hata kalıplarını tanımalı');

  const audioCode = readFileSync(join(ROOT, 'src/engine/audio.ts'), 'utf8');
  assert.ok(/private ensureCtx\(\)[\s\S]*?try\s*\{[\s\S]*?catch/.test(audioCode), 'audio.ts ensureCtx try/catch korumalı olmalı');
  assert.ok(/public playClick\(\)[\s\S]*?try\s*\{[\s\S]*?catch/.test(audioCode), 'audio.ts playClick try/catch korumalı olmalı');
});

test('arayüz koruyucusu: bildirimler 3 saniyede kapanır ve Kılavuz detay modalı üst katmanda açılır', () => {
  const appCode = readFileSync(join(ROOT, 'src/App.tsx'), 'utf8');
  assert.ok(
    appCode.includes('window.setTimeout(() => setToastState(null), 3000)'),
    'App.tsx bildirim zamanlayıcısı tam 3000ms olmalı'
  );

  const guideCode = readFileSync(join(ROOT, 'src/components/screens/GuideScreen.tsx'), 'utf8');
  assert.ok(guideCode.includes('z-[90]'), 'GuideScreen detay modalı z-[90] katmanında açılmalı');
  assert.ok(
    /onOpenDetail\(section\);\s*soundEngine\.playClick\(\)/.test(guideCode),
    'GuideCard tıklamasında ses hatası modal açılışını engellememeli'
  );
});

