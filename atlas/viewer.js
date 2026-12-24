function Sphere(canvas){
const gl=canvas.getContext('webgl',{antialias:false,alpha:false,preserveDrawingBuffer:true,powerPreference:'low-power'})
if(!gl) throw new Error('No WebGL')
function compile(type,source){
const s=gl.createShader(type)
gl.shaderSource(s,source);gl.compileShader(s)
if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s))
return s
}
const vs=compile(gl.VERTEX_SHADER,'attribute vec2 pos; varying vec2 xy; void main(){xy=pos;gl_Position=vec4(pos,0.,1.);}')
const fs=compile(gl.FRAGMENT_SHADER,`
precision highp float;
varying vec2 xy;
uniform sampler2D image;
uniform vec2 dim;
uniform vec4 controls;
uniform vec2 offset;
uniform float rectify;
const float tau=6.28318530718;
vec2 turn(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
void main(){
vec2 p=(xy-offset)*dim/min(dim.x,dim.y);
p=turn(p,controls.w);
float r=length(p)*controls.z;
float s=mix(2.*atan(.5*r),atan(r),rectify);
vec3 d=vec3(p/max(length(p),.00001)*sin(s),cos(s));
d.zy=turn(d.zy,controls.y);
float az=atan(d.x,d.z)/tau;
float v=.5-asin(clamp(d.y,-1.,1.))*2./tau;
vec2 uv=vec2(fract(az+controls.x),v);
gl_FragColor=texture2D(image,uv);
}`)
const program=gl.createProgram()
gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program)
if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program))
gl.useProgram(program)
const buf=gl.createBuffer()
gl.bindBuffer(gl.ARRAY_BUFFER,buf)
gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
const index=gl.getAttribLocation(program,'pos')
gl.enableVertexAttribArray(index);gl.vertexAttribPointer(index,2,gl.FLOAT,false,0,0)
const loc=key=>gl.getUniformLocation(program,key),params=['dim','controls','offset','rectify'].map(loc)
const tex=gl.createTexture()
gl.bindTexture(gl.TEXTURE_2D,tex)
for(const name of ['TEXTURE_WRAP_S','TEXTURE_WRAP_T'])gl.texParameteri(gl.TEXTURE_2D,gl[name],gl.CLAMP_TO_EDGE)
for(const name of ['TEXTURE_MIN_FILTER','TEXTURE_MAG_FILTER'])gl.texParameteri(gl.TEXTURE_2D,gl[name],gl.LINEAR)
let loaded=false
const set=im=>{
gl.bindTexture(gl.TEXTURE_2D,tex)
gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);loaded=true
}
function draw([heading=.5,pitch=-40,zoom=1.3,roll=0,dx=0,dy=0,rectify=0]){
 if(!loaded||gl.isContextLost())return
 gl.viewport(0,0,canvas.width,canvas.height)
 gl.uniform2f(params[0],canvas.width,canvas.height)
 gl.uniform4f(params[1],heading,pitch*Math.PI/180,zoom,roll*Math.PI/180)
 gl.uniform2f(params[2],dx,dy)
 gl.uniform1f(params[3],rectify)
 gl.drawArrays(gl.TRIANGLES,0,3)
}
return {draw,set,max:gl.getParameter(gl.MAX_TEXTURE_SIZE)}
}
