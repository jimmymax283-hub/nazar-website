let cachedIsSoftwareWebGL: boolean | null = null;

export function detectSoftwareWebGL(): boolean {
  if (cachedIsSoftwareWebGL !== null) return cachedIsSoftwareWebGL;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) {
      cachedIsSoftwareWebGL = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedIsSoftwareWebGL = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(
      gpu
    );
    return cachedIsSoftwareWebGL;
  } catch {
    cachedIsSoftwareWebGL = false;
    return false;
  }
}
