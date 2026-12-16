import * as T from './three.module.min.js'
export function mergeGeometries(group){
 group.updateMatrixWorld(true)
 const batches=new Map()
 group.traverse(o=>{
  if(!o.isMesh)return
  if(!batches.has(o.material))batches.set(o.material,{p:[],n:[],i:[]})
  const {p,n,i}=batches.get(o.material),g=o.geometry.clone().applyMatrix4(o.matrixWorld)
  const offset=p.length/3
  p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array)
  if(g.index)for(let idx of g.index.array)i.push(offset+idx)
  else for(let j=0;j<g.attributes.position.count;j++)i.push(offset+j)
 })
 group.clear()
 for(let [mat,{p,n,i}] of batches){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
  g.setIndex(i);group.add(new T.Mesh(g,mat))
 }
}
