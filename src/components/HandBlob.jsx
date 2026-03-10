// import { useEffect, useRef } from "react"
// import * as THREE from "three"
// import { Hands } from "@mediapipe/hands"
// import { Camera } from "@mediapipe/camera_utils"

// export default function HandBlob(){

// const mountRef = useRef(null)

// useEffect(()=>{

// // SCENE
// const scene = new THREE.Scene()

// const camera3D = new THREE.PerspectiveCamera(
// 75,
// window.innerWidth/window.innerHeight,
// 0.1,
// 1000
// )

// camera3D.position.z = 6

// const renderer = new THREE.WebGLRenderer({alpha:true})
// renderer.setSize(window.innerWidth,window.innerHeight)

// mountRef.current.appendChild(renderer.domElement)


// // LIGHTS
// scene.add(new THREE.AmbientLight(0xffffff,1))

// const pointLight = new THREE.PointLight(0xffffff,3)
// pointLight.position.set(2,2,2)
// scene.add(pointLight)


// // BLOB
// const blob = new THREE.Mesh(
// new THREE.SphereGeometry(0.5,64,64),
// new THREE.MeshStandardMaterial({
// color:0x00ffff,
// emissive:0x00ffff,
// emissiveIntensity:2,
// metalness:0.4,
// roughness:0.2
// })
// )

// scene.add(blob)


// // HAND GROUP
// const handGroup = new THREE.Group()
// scene.add(handGroup)


// // HAND CONNECTIONS
// const connections = [
// [0,1],[1,2],[2,3],[3,4],
// [0,5],[5,6],[6,7],[7,8],
// [5,9],[9,10],[10,11],[11,12],
// [9,13],[13,14],[14,15],[15,16],
// [13,17],[17,18],[18,19],[19,20],
// [0,17]
// ]


// // ANIMATION
// function animate(){

// blob.rotation.x += 0.01
// blob.rotation.y += 0.01

// renderer.render(scene,camera3D)
// requestAnimationFrame(animate)

// }

// animate()


// // VIDEO (HIDDEN)
// const video = document.createElement("video")
// video.style.display="none"
// document.body.appendChild(video)


// // MEDIAPIPE
// const hands = new Hands({
// locateFile:(file)=>{
// return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
// }
// })

// hands.setOptions({
// maxNumHands:2,
// modelComplexity:1,
// minDetectionConfidence:0.7,
// minTrackingConfidence:0.7
// })


// // RESULTS
// hands.onResults((results)=>{

// // clear old hand
// while(handGroup.children.length){
// handGroup.remove(handGroup.children[0])
// }

// if(!results.multiHandLandmarks) return

// results.multiHandLandmarks.forEach((landmarks)=>{

// // BLOB FOLLOW
// const finger = landmarks[8]

// blob.position.set(
// (finger.x-0.5)*10,
// -(finger.y-0.5)*10,
// 0
// )


// // DOTS
// landmarks.forEach((p)=>{

// const dot = new THREE.Mesh(
// new THREE.SphereGeometry(0.08,8,8),
// new THREE.MeshBasicMaterial({color:0xffffff})
// )

// dot.position.set(
// (p.x-0.5)*10,
// -(p.y-0.5)*10,
// 0
// )

// handGroup.add(dot)

// })


// // LINES
// connections.forEach(([a,b])=>{

// const p1 = landmarks[a]
// const p2 = landmarks[b]

// const geometry = new THREE.BufferGeometry().setFromPoints([
// new THREE.Vector3((p1.x-0.5)*10, -(p1.y-0.5)*10,0),
// new THREE.Vector3((p2.x-0.5)*10, -(p2.y-0.5)*10,0)
// ])

// const line = new THREE.Line(
// geometry,
// new THREE.LineBasicMaterial({color:0x00ffff})
// )

// handGroup.add(line)

// })

// })

// })


// // CAMERA
// const cam = new Camera(video,{
// onFrame: async ()=>{
// await hands.send({image:video})
// },
// width:640,
// height:480
// })

// cam.start()

// },[])

// return <div ref={mountRef}></div>

// }

import { useEffect, useRef } from "react"
import * as THREE from "three"
import { Hands } from "@mediapipe/hands"
import { Camera } from "@mediapipe/camera_utils"

export default function HandBlob() {
  const mountRef = useRef(null)

  useEffect(() => {
    // --- SCENE & CAMERA ---
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x000000)
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000)
    camera.position.z = 6

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.setPixelRatio(window.devicePixelRatio)
    mountRef.current.appendChild(renderer.domElement)

    // --- LIGHTS ---
    scene.add(new THREE.AmbientLight(0xffffff, 0.5))
    const pointLight = new THREE.PointLight(0x00ffff, 2, 100)
    pointLight.position.set(5, 5, 5)
    scene.add(pointLight)

    // --- PARTICLE & DOT SYSTEM ---
    const trailParticles = []
    const particleMaterial = new THREE.MeshBasicMaterial({ color: 0xffaa00, transparent: true, blending: THREE.AdditiveBlending })
    const dotMaterial = new THREE.MeshBasicMaterial({ color: 0x00ffff, transparent: true, blending: THREE.AdditiveBlending })

    // --- DRAWING LINE ---
    const drawPoints = []
    const drawGeometry = new THREE.BufferGeometry()
    const drawMaterial = new THREE.LineBasicMaterial({ color: 0xff00ff, linewidth: 3, transparent: true, blending: THREE.AdditiveBlending })
    const drawLine = new THREE.Line(drawGeometry, drawMaterial)
    scene.add(drawLine)

    // --- HAND GROUP ---
    const handGroup = new THREE.Group()
    scene.add(handGroup)

    // --- CENTRAL BLOB & WIRE ---
    let centralBlob = null
    let handWire = null

    function updateHandsBlobAndWire(handPositions) {
      if (handPositions.length === 2) {
        const [hand1, hand2] = handPositions
        const mid = hand1.clone().add(hand2).multiplyScalar(0.5)

        // central blob
        if (!centralBlob) {
          centralBlob = new THREE.Mesh(
            new THREE.SphereGeometry(0.5, 64, 64),
            new THREE.MeshStandardMaterial({ color: 0x00ffff, emissive: 0x00ffff, emissiveIntensity: 2, roughness: 0.3, metalness: 0.8 })
          )
          scene.add(centralBlob)
        }
        centralBlob.position.copy(mid)

        // wire/line between hands
        if (!handWire) {
          const geometry = new THREE.BufferGeometry().setFromPoints([hand1, hand2])
          const material = new THREE.LineBasicMaterial({ color: 0xff00ff, linewidth: 3, transparent: true, blending: THREE.AdditiveBlending })
          handWire = new THREE.Line(geometry, material)
          scene.add(handWire)
        } else {
          handWire.geometry.setFromPoints([hand1, hand2])
          handWire.geometry.attributes.position && (handWire.geometry.attributes.position.needsUpdate = true)
        }
      } else {
        if (centralBlob) { scene.remove(centralBlob); centralBlob = null }
        if (handWire) { scene.remove(handWire); handWire = null }
      }
    }

    // --- SPAWN PARTICLE ---
    function spawnParticle(position) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 6), particleMaterial.clone())
      p.position.copy(position)
      p.velocity = new THREE.Vector3((Math.random()-0.5)*0.3,(Math.random()-0.5)*0.3,(Math.random()-0.5)*0.3)
      p.age = 1.0
      trailParticles.push(p)
      scene.add(p)
    }

    // --- CONNECTIONS ---
    const connections = [
      [0,1],[1,2],[2,3],[3,4],
      [0,5],[5,6],[6,7],[7,8],
      [5,9],[9,10],[10,11],[11,12],
      [9,13],[13,14],[14,15],[15,16],
      [13,17],[17,18],[18,19],[19,20],
      [0,17]
    ]

    // --- ANIMATE ---
    function animate() {
      for (let i = trailParticles.length-1; i>=0; i--) {
        const p = trailParticles[i]
        p.position.add(p.velocity)
        p.age -= 0.02
        p.scale.setScalar(p.age*0.5+0.1)
        p.material.opacity = p.age
        if(p.age<=0){ scene.remove(p); trailParticles.splice(i,1) }
      }
      renderer.render(scene, camera)
      requestAnimationFrame(animate)
    }
    animate()

    // --- VIDEO ---
    const video = document.createElement("video")
    video.style.display = "none"
    document.body.appendChild(video)

    // --- MEDIAPIPE HANDS ---
    const hands = new Hands({ locateFile: (file)=>`https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}` })
    hands.setOptions({ maxNumHands:2, modelComplexity:1, minDetectionConfidence:0.7, minTrackingConfidence:0.7 })

    hands.onResults((results)=>{
      while(handGroup.children.length) handGroup.remove(handGroup.children[0])
      if(!results.multiHandLandmarks) return

      const handPositions = []

      results.multiHandLandmarks.forEach((landmarks)=>{
        const tip = landmarks[8]
        const x = (tip.x-0.5)*10
        const y = -(tip.y-0.5)*10
        const fingerPos = new THREE.Vector3(x,y,0)
        handPositions.push(fingerPos)

        spawnParticle(fingerPos)

        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.07,8,8), dotMaterial.clone())
        dot.position.copy(fingerPos)
        handGroup.add(dot)

        drawPoints.push(fingerPos.clone())
        if(drawPoints.length>200) drawPoints.shift()
        drawGeometry.setFromPoints(drawPoints)
        drawGeometry.attributes.position && (drawGeometry.attributes.position.needsUpdate = true)

        connections.forEach(([a,b])=>{
          const p1 = landmarks[a]
          const p2 = landmarks[b]
          const lineGeo = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3((p1.x-0.5)*10, -(p1.y-0.5)*10,0),
            new THREE.Vector3((p2.x-0.5)*10, -(p2.y-0.5)*10,0)
          ])
          const line = new THREE.Line(lineGeo,new THREE.LineBasicMaterial({color:0x00ffff,transparent:true,blending:THREE.AdditiveBlending}))
          handGroup.add(line)
        })
      })

      // --- central blob & wire between hands ---
      updateHandsBlobAndWire(handPositions)
    })

    // --- CAMERA ---
    const cam = new Camera(video, { onFrame: async()=>await hands.send({image:video}), width:640, height:480 })
    cam.start()

  },[])

  return <div ref={mountRef}></div>
}