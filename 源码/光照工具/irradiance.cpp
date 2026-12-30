// Diffuse irradiance cache for Twin Berry Island.
// Offline only: voxelize local world geometry and trace sky accessibility,
// first diffuse sunlight and visibility of the practical light fixtures.
#include <cstdio>
#include <cmath>
#include <vector>
#include <array>
#include <algorithm>
#include <thread>
#include <atomic>
#include <fstream>
#include <cstdint>
#include <chrono>
#include <string>
using namespace std;
using U=uint8_t;
// With linear filtering, sampling the two shared edges exactly is
// sufficient. x=8 and x=0 of adjacent tiles trace the same world ray.
// 21 samples still span 8 metres at 40 cm. No extrapolated gutters.
constexpr int N=376, PL=N*N,NY=240,lo=148, span=21, levels=40;
constexpr int nr=176,steps=133,cols=4096/span,grid=256,mid=grid/2;
struct V {
 float x,y,z;
 V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
 V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
 V operator*(float k)const{return {x*k,y*k,z*k};}
 float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
 float length2()const{return dot(*this);}
 float len()const{return sqrt(length2());}
};
struct Triangle {V a,b,c;int albedo;};
struct Light {V p;float reach,power;};
struct Block {int x,z;vector<int> faces;vector<Light> lights;};
struct Ray {float up,reflect;int offset[steps],limit[levels];};
vector<Triangle> tris;
vector<Block> list;
vector<U> atlas;
atomic<int> nextBlock(0),completed(0);
int indexOf[grid][grid],rows;
vector<int> startSlice,sliceCount;
Ray rays[nr];
bool annex=false;
vector<int> sections;
constexpr int sunSteps=157;
int sun[sunSteps];
chrono::steady_clock::time_point start;
float seconds(){return chrono::duration<float>(chrono::steady_clock::now()-start).count();}
float clamp01(float a){return max(0.f,min(1.f,a));}
int addr(V p){return int(p.x+.5f)+N*int(p.z+.5f)+PL*int(p.y+.5f);}
int offset(V p){return int(roundf(p.x))+N*int(roundf(p.z))+PL*int(roundf(p.y));}
int heightAt(int j){return annex?11+5*j:11+2*j+2*max(0,j-8)+2*max(0,j-23);}
void init(){
 for(int i=0;i<nr;i++){
  float v=1.f-2.f*(float(i)+.5f)/nr,h=sqrtf(1-v*v),angle=i*2.399963f;
  V ray={h*cosf(angle),v,h*sinf(angle)};
  rays[i].up=v;
  rays[i].reflect=.22+.78*clamp01(.6f-ray.dot({-.524f,.702f,.457f}));
  for(int j=0;j<steps;j++)rays[i].offset[j]=offset(ray*(j+1.14f));
  for(int j=0;j<levels;j++)rays[i].limit[j]=v>=0.f?min(steps,int((NY-heightAt(j)-1.6f)/(v+.000001f))):min(steps,int((heightAt(j)-.45f)/(-v)));
 }
 for(int k=0;k<sunSteps;k++)sun[k]=offset(V{-.531f,.718f,.45f}*(k+2.35f));
 FILE *fp=fopen("lighting.geometry","rb");int16_t f[10];
 if(!fp){fprintf(stderr,"Missing lighting.geometry, run export.cjs first.\n");exit(1);}
 for(auto &a:indexOf)for(auto &i:a)i=-1;
 ifstream bounds("lighting.bounds");float x,z,w,d,ang;
 while(bounds>>x>>z>>w>>d>>ang){
  int layers=0;
  if(annex&&(!(bounds>>layers)||layers<2||layers>levels)){fprintf(stderr,"Invalid annex slot.\n");exit(2);}
  float s=sinf(ang*.017453293f),c=cosf(ang*.017453293f),ext=4.*(fabs(s)+fabs(c))+.35;
  for(int row=0;row<grid;row++)for(int col=0;col<grid;col++){
   float dx=(col-mid)*8+4-x,dz=(row-mid)*8+4-z;
   if(abs(dx*c-dz*s)>w+ext||abs(dx*s+dz*c)>d+ext||indexOf[row][col]>=0)continue;
   sections.push_back(layers);indexOf[row][col]=int(list.size());list.push_back({(col-mid)*8,(row-mid)*8,{},{}});
  }
 }
 if(list.empty()){fprintf(stderr,"No light volume bounds found.\n");exit(2);}
 while(fread(f,sizeof(f),1,fp)){
  V a={f[0]/32.f,f[1]/128.f,f[2]/32.f},b={f[3]/32.f,f[4]/128.f,f[5]/32.f},c={f[6]/32.f,f[7]/128.f,f[8]/32.f};
  if(max({a.y,b.y,c.y})<.35||min({a.y,b.y,c.y})>22.45f)continue;
  V r=b-a,t=c-a;
  if(r.length2()*t.length2()-r.dot(t)*r.dot(t)<.000003f)continue;
  int n=tris.size();tris.push_back({a,b,c,int(f[9])});
  int left=floor(min({a.x,b.x,c.x})/8)+mid-2,right=floor(max({a.x,b.x,c.x})/8)+mid+2;
  int north=floor(min({a.z,b.z,c.z})/8)+mid-2,south=floor(max({a.z,b.z,c.z})/8)+mid+2;
  for(int j=max(0,north);j<=min(grid-1,south);j++)for(int i=max(0,left);i<=min(grid-1,right);i++){
   int b=indexOf[j][i];if(b>=0)list[b].faces.push_back(n);
  }
 }
 fclose(fp);
 ifstream lamp("lighting.lamps");Light light;
 while(lamp>>light.p.x>>light.p.y>>light.p.z>>light.reach>>light.power){
  for(auto &b:list){
   if(abs(light.p.x-b.x-4)<4+light.reach&&abs(light.p.z-b.z-4)<4+light.reach)b.lights.push_back(light);
  }
 }
 // Upper galleries need denser sky transfer above the first storey.
 // Keep single-storey tiles compact to fit common mobile texture limits.
 int slices=0;
 for(const auto &b:list){
  int x=b.x+4,z=b.z+4;
  const auto near=[=](int u,int v,int radius){return (x-u)*(x-u)+(z-v)*(z-v)<radius*radius;};
  int n=near(-90,21,38)||near(-141,-48,22)?40:near(-190,1,29)||near(98,-31,32)||near(-46,-79,21)||near(75,-318,24)?34:24;
  if(annex)n=sections[sliceCount.size()];
  startSlice.push_back(slices);sliceCount.push_back(n);slices+=n;
 }
 rows=(slices+cols-1)/cols;
 // This is the uncompressed, intermediate ray table only. Equal stacks
 // must be joined after filtering and cross-tile edge averaging. packLight
 // verifies the mobile 4096 limit before writing either runtime texture.
 if(slices>=65535){fprintf(stderr,"Probe table exceeds 16-bit indices (%d layers).\n",slices);exit(3);}
 if(rows*span>4096)fprintf(stderr,"Packing required for %d raw rows before export.\n",rows);

 atlas.resize(rows*cols*span*span*3);fprintf(stderr,"%zu tiles, %zu facets, %d x %d\n",list.size(),tris.size(),cols*span,rows*span);
}
struct Local {
 vector<U> solid,shade;
 Local():solid(NY*PL),shade(NY*PL){}
 void insert(const Triangle &t,V origin){
  V a=t.a,b=t.b,c=t.c;
  if((b-a).length2()<(c-a).length2())swap(b,c);
  if((b-c).length2()>(b-a).length2())swap(a,c);
  a=(a-origin)*10;b=(b-origin)*10;c=(c-origin)*10;
  V u=b-a,v=c-a;float d=sqrtf(max(.00001f,u.length2()));
  float twiceArea2=max(.00001f,v.length2()*u.length2()-v.dot(u)*v.dot(u));
  int h=1+int(1.32f*sqrtf(twiceArea2)/d);
  const int n=t.albedo>255?38:t.albedo;
  for(int i=0;i<=h;i++){
   float y=float(i)/h;
   V p=a+v*y;
   int m=1+int(d*(1-y)*1.34f);
   V step=u*((1-y)/m);
   for(int k=0;k<=m;k++){
    if(p.x>0&&p.z>0&&p.y>0&&p.x<N-.6&&p.z<N-.6&&p.y<NY-.6){
     U &s=solid[addr(p)];s=max(s,U(n));
    }
    p=p+step;
   }
  }
 }
 float transmission(int start) {
  U &saved=shade[start];if(saved)return saved*.0039215686f;
  int y=start/PL,r=(start-y*PL)/N,x=start%N;
  int n=min({sunSteps,int(x*1.85f),int((NY-y-1)*1.37f),int((N-r-1)*2.15f)})-3;
  for(int k=0;k<n;k++)if(solid[start+sun[k]]){saved=1;return .0;}
  saved=255;return 1.;
 }
 void bake(int id){
  const auto &b=list[id];
  V origin={(float)b.x-14.8f,0,(float)b.z-14.8f};
  fill(solid.begin(),solid.end(),0);fill(shade.begin(),shade.end(),0);
  for(int k:b.faces)insert(tris[k],origin);
  for(int l=0;l<sliceCount[id];l++){
   int row=(startSlice[id]+l)/cols,col=(startSlice[id]+l)%cols;
   for(int j=0;j<span;j++)for(int i=0;i<span;i++){
    V from={lo+4.f*i,float(heightAt(l)),lo+4.f*j};
    const int source=addr(from);float sky=0,sunshine=0,power=0.0,web=0;
    for(int k=0;k<nr;k++){
     const Ray &r=rays[k];
     int hit=0,dist=0,len=r.limit[l];
     const auto *ptr=&solid[source];
     int step=solid[source]?1:0;
     for(int s=step;s<len;s++)if(ptr[r.offset[s]]){hit=ptr[r.offset[s]];dist=s;break;}
     float weight=r.up>=0?.65f+r.up*.7f:.14f;
     web+=weight;
     if(hit){
       float a=dist*(1.f/steps);
       float far=a*.18f;
       sky+=weight*far;
       if(dist>1){
        int ix=source+r.offset[dist-2];
        float t=transmission(ix);
        sunshine+=r.reflect*(hit/180.f)*(.032f+.968f*t)*(.99f-.52f*a);
       }
     }else{
       sky+=(r.up>=0?1.f:.57f)*weight;
       if(r.up<0)sunshine+=.32f;
     }
    }
    for(Light lamp:b.lights){
     V delta=lamp.p-(origin+from*.1f);
     float d2=delta.length2(),radius=lamp.reach;
     if(d2>=radius*radius)continue;
     float len=sqrtf(d2),amp=clamp01(1-d2/(radius*radius));
     float amount=lamp.power*amp*amp/(.63f+.82f*d2);
     if(delta.y>-.18f)amount*=1.37;
     V dir=delta*(1/max(.001f,len));
     int n=int(len*10-2.47f);
     int seen=0;
     for(int i=2;i<n;i++)if(solid[source+offset(dir*i)]){if(++seen>1)break;}
     power+=amount*(seen==0?1.f:seen==1?.49f:.083f);
    }
    size_t pix=(size_t((row*span+j)*cols*span+col*span+i))*3;
    atlas[pix]=U(roundf(sqrtf(clamp01(sky/web))*255.f));
    atlas[pix+1]=U(roundf(sqrtf(clamp01(sunshine*(2.84f/nr)))*255.f));
    atlas[pix+2]=U(roundf(sqrtf(clamp01(power*.48f))*255.f));
   }
  }
 }
};
int main(int argc,char**argv){
 annex=argc==2&&std::string(argv[1])=="--annex";
 start=chrono::steady_clock::now();init();vector<thread> jobs;
 for(int j=0;j<6;j++)jobs.emplace_back([](){
  Local work;
  while(true){
   int n=nextBlock++;if(n>=int(list.size()))break;
   work.bake(n);int number=++completed;
   if(number%100==0)fprintf(stderr,"%d of %zu, %.2fs\n",number,list.size(),seconds());
  }
 });
 for(auto &t:jobs)t.join();
 ofstream data("lightfield.bin",ios::binary);data.write((char*)atlas.data(),atlas.size());
 ofstream meta("lightfield.txt");meta<<cols*span<<' '<<rows*span<<' '<<span<<'\n';for(auto &r:indexOf){for(int k:r)meta<<(k<0?-1:startSlice[k])<<' ';meta<<'\n';}
 ofstream limits("lightfield.levels",ios::binary);
 for(auto &r:indexOf)for(int k:r)limits.put(char(k<0?0:sliceCount[k]));
 fprintf(stderr,"finished %.2fs\n",seconds());
}
