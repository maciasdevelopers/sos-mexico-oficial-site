const fs = require('node:fs/promises');
const path = require('node:path');

const apkPath = path.resolve(
  __dirname,
  '../projects/reloj-checador/android/app/build/outputs/apk/debug/app-debug.apk'
);
const downloadDirectory = path.resolve(
  __dirname,
  '../dist/reloj-checador/browser/downloads'
);
const downloadPath = path.join(downloadDirectory, 'reloj-checador.apk');

async function publishApk() {
  const file = await fs.open(apkPath, 'r');
  const signature = Buffer.alloc(4);
  let bytesRead;
  try {
    ({ bytesRead } = await file.read(signature, 0, signature.length, 0));
  } finally {
    await file.close();
  }

  if (
    bytesRead !== signature.length
    || signature[0] !== 0x50
    || signature[1] !== 0x4b
    || signature[2] !== 0x03
    || signature[3] !== 0x04
  ) {
    throw new Error(`El archivo generado no parece un APK ZIP válido: ${apkPath}`);
  }

  await fs.mkdir(downloadDirectory, { recursive: true });
  await fs.copyFile(apkPath, downloadPath);
  //console.log(`APK listo para publicar: ${downloadPath}`);
}

publishApk().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
