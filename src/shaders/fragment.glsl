varying vec2 vUv;

void main(){

float dist = distance(vUv, vec2(0.5));

float glow = 0.02 / dist;

vec3 color = vec3(0.0,0.9,1.0) * glow * 3.0;

gl_FragColor = vec4(color,1.0);

}