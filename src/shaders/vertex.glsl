varying vec2 vUv;

uniform float time;

void main(){

vUv = uv;

vec3 pos = position;

pos += normal * sin(time + position.y * 5.0) * 0.1;

gl_Position =
projectionMatrix *
modelViewMatrix *
vec4(pos,1.0);

}