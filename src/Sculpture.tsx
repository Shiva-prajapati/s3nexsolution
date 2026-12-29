import { useEffect, useRef } from 'react'

// The studio texture is projected onto a relief mesh. These two contours
// describe the raised chrome face and the recessed glass rim in texture pixels.
const face =
  'M1240 78 L1080 316 L548 340 C393 349 362 514 503 512 L883 501 C1303 487 1318 1082 736 1124 L16 1175 L202 883 L722 852 C951 854 895 681 770 697 L453 704 C7 718 110 156 546 132 Z'
const vertex = `#version 300 es
in vec3 p;
uniform vec2 angle;
out vec2 uv;
out vec3 pos;
void main() {
  uv = p.xy * .5 + .5;
  vec2 a = cos(angle), b = sin(angle);
  vec3 v = vec3(p.x,-p.y,p.z);
  v.xz = mat2(a.x,b.x,-b.x,a.x) * v.xz;
  v.yz = mat2(a.y,b.y,-b.y,a.y) * v.yz;
  pos = v;
  gl_Position = vec4(v.xy*.91, -v.z, 1.0 - v.z*.13);
}`
const fragment = `#version 300 es
precision highp float;
in vec2 uv;
in vec3 pos;
uniform sampler2D studio;
uniform float light;
out vec4 color;
void main() {
  vec4 t=texture(studio,uv);
  if(t.a<.14) discard;
  vec3 n=normalize(cross(dFdx(pos),dFdy(pos)));
  vec3 r=reflect(normalize(pos-vec3(0.,0.,6.)),n);
  float strip = exp(-25.*pow(abs(r.x + .45*r.y + light + pos.x*.5),2.));
  float rim = pow(1.-abs(n.z),2.);
  vec3 glint = vec3(.68,.82,1.)*strip*(.042+.19*t.r)+vec3(.05,.19,.52)*rim;
  color=vec4((t.rgb+glint)*t.a,t.a);
}`

function geometry() {
  const size = 96
  const field = document.createElement('canvas')
  field.width = field.height = size + 1
  const ctx = field.getContext('2d')!
  ctx.scale(size / 1280, size / 1280)
  const profile = new Path2D(face)
  ctx.filter = 'blur(3px)'
  ctx.fill(profile)
  const depth = ctx.getImageData(0, 0, size + 1, size + 1).data
  const points = [],
    triangles = []
  for (let j = 0; j <= size; j++)
    for (let i = 0; i <= size; i++) {
      const k = j * (size + 1) + i,
        x = (i * 2) / size - 1,
        y = (j * 2) / size - 1
      const h = depth[k * 4 + 3] / 255
      points.push(x, y, (h - 0.56) * 0.27 - 0.07 * x * x - 0.035 * y * y + 0.025)
      if (i < size && j < size) triangles.push(k, k + 1, k + size + 1, k + 1, k + size + 2, k + size + 1)
    }
  return { points: new Float32Array(points), triangles: new Uint16Array(triangles) }
}

export default function Sculpture() {
  const ref = useRef<HTMLCanvasElement>(null)
  const poster = useRef<HTMLImageElement>(null)
  useEffect(() => {
    const canvas = ref.current!,
      img = poster.current!
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    if (reduced.matches || navigator.hardwareConcurrency <= 2) return
    let dispose = () => {},
      stopped = false
    // Let visitors see the image immediately. Allocate a GPU context on interaction.
    const activate = () =>
      img
        .decode()
        .then(() => {
          if (stopped) return
          const gl = canvas.getContext('webgl2', {
            alpha: true,
            antialias: true,
            failIfMajorPerformanceCaveat: true,
          })
          if (!gl) return
          const program = gl.createProgram()!
          for (const [type, source] of [
            [gl.VERTEX_SHADER, vertex],
            [gl.FRAGMENT_SHADER, fragment],
          ] as const) {
            const shader = gl.createShader(type)!
            gl.shaderSource(shader, source)
            gl.compileShader(shader)
            gl.attachShader(program, shader)
            gl.deleteShader(shader)
          }
          gl.linkProgram(program)
          if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
          gl.useProgram(program)
          const angle = gl.getUniformLocation(program, 'angle'),
            light = gl.getUniformLocation(program, 'light')
          const { points, triangles } = geometry()
          const vbo = gl.createBuffer(),
            indices = gl.createBuffer(),
            tex = gl.createTexture()
          gl.bindBuffer(gl.ARRAY_BUFFER, vbo)
          gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW)
          const p = gl.getAttribLocation(program, 'p')
          gl.vertexAttribPointer(p, 3, gl.FLOAT, false, 0, 0)
          gl.enableVertexAttribArray(p)
          gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices)
          gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, triangles, gl.STATIC_DRAW)
          gl.bindTexture(gl.TEXTURE_2D, tex)
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
          gl.generateMipmap(gl.TEXTURE_2D)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
          gl.enable(gl.DEPTH_TEST)
          const resize = () => {
            const size = Math.min(1250, Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio)))
            canvas.width = canvas.height = size
            gl.viewport(0, 0, size, size)
          }
          const ro = new ResizeObserver(resize)
          ro.observe(canvas)
          resize()
          let x = 0,
            y = 0,
            tx = 0,
            ty = 0,
            last = 0,
            id = 0
          const pointer = (e: PointerEvent) => {
            tx = (e.clientX / innerWidth - 0.5) * 0.36
            ty = (e.clientY / innerHeight - 0.5) * 0.28
          }
          const reset = () => {
            tx = ty = 0
          }
          const frame = (now: number) => {
            id = requestAnimationFrame(frame)
            if (reduced.matches || now - last < (innerWidth < 760 ? 41 : 27)) return
            last = now
            x += (tx - x) * 0.105
            y += (ty - y) * 0.105
            const t = now * 0.00054
            gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
            gl.uniform2f(angle, x + 0.048 * Math.sin(t), y + 0.033 * Math.cos(t))
            gl.uniform1f(light, 0.64 * Math.sin(t * 0.82) + x * 1.7)
            gl.drawElements(gl.TRIANGLES, triangles.length, gl.UNSIGNED_SHORT, 0)
            canvas.style.opacity = '1'
            img.style.opacity = '0'
          }
          const observe = new IntersectionObserver(([entry]) => {
            cancelAnimationFrame(id)
            if (entry.isIntersecting) id = requestAnimationFrame(frame)
          })
          observe.observe(canvas)
          const lost = () => {
            canvas.style.opacity = '0'
            img.style.opacity = '1'
            observe.disconnect()
            cancelAnimationFrame(id)
          }
          canvas.addEventListener('webglcontextlost', lost)
          window.addEventListener('pointermove', pointer)
          document.addEventListener('pointerleave', reset)
          dispose = () => {
            lost()
            ro.disconnect()
            canvas.removeEventListener('webglcontextlost', lost)
            window.removeEventListener('pointermove', pointer)
            document.removeEventListener('pointerleave', reset)
            gl.deleteBuffer(vbo)
            gl.deleteBuffer(indices)
            gl.deleteTexture(tex)
            gl.deleteProgram(program)
          }
        })
        .catch(() => {}) // Keep the poster on browsers without GPU support.
    const begin = () => {
      window.removeEventListener('pointermove', begin)
      window.removeEventListener('pointerdown', begin)
      if (!reduced.matches) activate()
    }
    window.addEventListener('pointermove', begin, { passive: true })
    window.addEventListener('pointerdown', begin, { passive: true })
    return () => {
      stopped = true
      window.removeEventListener('pointermove', begin)
      window.removeEventListener('pointerdown', begin)
      dispose()
    }
  }, [])
  return (
    <div className="sculpture" aria-hidden="true">
      <img src="./symbol.webp" width="540" height="540" ref={poster} alt="" fetchPriority="high" />
      <canvas ref={ref} />
    </div>
  )
}
