export const skyVertex = /* glsl */ `
  varying vec3 vWorldPosition;

  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

export const skyLocalVertex = /* glsl */ `
  varying vec3 vWorldPosition;

  void main() {
    vWorldPosition = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

export const skyFragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uTop;
  uniform vec3 uHorizon;
  uniform vec3 uHorizonWarm;
  uniform vec3 uBottom;
  uniform vec3 uSunColor;
  uniform vec3 uSunDirection;

  varying vec3 vWorldPosition;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 345.45));
    p += dot(p, p + 34.345);
    return fract(p.x * p.y);
  }

  float valueNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    for (int index = 0; index < 5; index += 1) {
      value += amplitude * valueNoise(p);
      p = p * 2.03 + vec2(1.7, 9.2);
      amplitude *= 0.5;
    }
    return value;
  }

  void main() {
    vec3 direction = normalize(vWorldPosition);
    float height = clamp(direction.y * 0.5 + 0.5, 0.0, 1.0);

    vec2 flatDirection = normalize(direction.xz + vec2(0.0001));
    vec2 flatSun = normalize(uSunDirection.xz);
    float warmth = pow(max(dot(flatDirection, flatSun), 0.0), 3.0);

    vec3 horizon = mix(uHorizon, uHorizonWarm, warmth * 0.55);
    vec3 color = mix(uBottom, horizon, smoothstep(0.0, 0.52, height));
    color = mix(color, uTop, smoothstep(0.52, 1.0, height));

    float sun = max(dot(direction, normalize(uSunDirection)), 0.0);
    color += uSunColor * pow(sun, 420.0) * 2.4;
    color += uSunColor * pow(sun, 16.0) * 0.14;

    float cloudMask =
      smoothstep(0.1, 0.38, direction.y) *
      (1.0 - smoothstep(0.72, 1.0, direction.y) * 0.55);
    vec2 cloudUv = direction.xz / max(0.12, direction.y + 0.18);
    float drift = uTime * 0.006;
    float layerA = fbm(cloudUv * 0.9 + vec2(drift, drift * 0.5));
    float layerB = fbm(cloudUv * 2.1 - vec2(drift * 0.7, drift * 0.3));
    float clouds = smoothstep(0.58, 0.82, layerA * 0.75 + layerB * 0.25);
    vec3 cloudColor = mix(vec3(0.94, 0.98, 1.0), uHorizonWarm, 0.18);
    color = mix(color, cloudColor, clouds * cloudMask * 0.48);

    float wisps = smoothstep(0.66, 0.9, fbm(cloudUv * 3.4 + vec2(-drift * 0.4, drift * 0.2)));
    color = mix(color, vec3(1.0, 0.99, 0.96), wisps * cloudMask * 0.1);

    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`

export const poolVertex = /* glsl */ `
  uniform float uTime;

  varying vec2 vUv;
  varying vec3 vWorld;

  void main() {
    vUv = uv;
    vec3 displaced = position;
    displaced.z += sin(position.x * 1.5 + uTime * 0.8) * 0.04;
    displaced.z += cos(position.y * 1.1 - uTime * 0.6) * 0.04;

    vec4 world = modelMatrix * vec4(displaced, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

export const poolFragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uDeep;
  uniform vec3 uShallow;

  varying vec2 vUv;
  varying vec3 vWorld;

  void main() {
    vec2 point = vWorld.xz;
    float first = sin(point.x * 0.9 + uTime * 0.7) * sin(point.y * 0.7 - uTime * 0.5);
    float second = sin((point.x + point.y) * 0.55 + uTime * 0.35);

    vec3 color = mix(uDeep, uShallow, first * 0.5 + 0.5);
    color += vec3(0.5, 1.0, 0.9) * pow(second * 0.5 + 0.5, 8.0) * 0.22;

    float distanceFromCenter = length(vUv - 0.5) * 2.0;
    float alpha = smoothstep(1.0, 0.72, distanceFromCenter) * 0.82;
    gl_FragColor = vec4(color, alpha);
  }
`

export const cloudSeaVertex = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

export const cloudSeaFragment = /* glsl */ `
  uniform float uTime;

  varying vec2 vUv;

  void main() {
    vec2 point = (vUv - 0.5) * 180.0;
    float drift = uTime * 0.012;
    float bands =
      sin(point.x * 0.09 + drift) * 0.5 +
      sin(point.y * 0.11 - drift * 0.7) * 0.3 +
      sin((point.x + point.y) * 0.05 + drift * 0.4) * 0.2;

    vec3 cool = vec3(0.47, 0.7, 0.67);
    vec3 warm = vec3(0.93, 0.8, 0.6);
    vec3 color = mix(cool, warm, bands * 0.5 + 0.5);

    float radial = length(vUv - 0.5) * 2.0;
    float alpha = smoothstep(1.0, 0.35, radial) * 0.9;
    gl_FragColor = vec4(color, alpha);
  }
`

export const waterVertex = /* glsl */ `
  uniform float uTime;

  varying vec2 vUv;
  varying vec3 vWorld;

  void main() {
    vUv = uv;
    vec3 displaced = position;
    displaced.z += sin(position.x * 1.6 + uTime * 0.8) * 0.025;
    displaced.z += cos(position.y * 1.3 - uTime * 0.6) * 0.025;

    vec4 world = modelMatrix * vec4(displaced, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

export const waterFragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uDeep;
  uniform vec3 uShallow;
  uniform vec3 uGlow;

  varying vec2 vUv;
  varying vec3 vWorld;

  float ripple(vec2 point) {
    return sin(point.x * 0.7 + uTime * 0.7) * sin(point.y * 0.55 - uTime * 0.5);
  }

  void main() {
    vec2 point = vWorld.xz;
    float first = ripple(point * 0.35) * 0.5 + 0.5;
    float second = ripple(point * 0.8 + 4.0) * 0.5 + 0.5;

    vec3 color = mix(uDeep, uShallow, first * 0.6 + second * 0.4);
    color += uGlow * pow(second, 10.0) * 0.16;

    float edgeFade = smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.82, vUv.y);
    gl_FragColor = vec4(color, 0.7 * edgeFade + 0.08);
  }
`
