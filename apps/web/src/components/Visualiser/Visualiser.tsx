import {RefObject, useCallback, useEffect, useRef} from "react";
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import {PathDataContextInterface, PathParamsState} from "../../types/PathFinder";
import {usePathContext} from "../../context/pathDataContext";

const createMarker = (
    color: string,
    coordinates: number[],
    name: string
): THREE.Mesh => {
    const geometry = new THREE.SphereGeometry( 20, 32, 16 ),
        material: THREE.MeshBasicMaterial = new THREE.MeshBasicMaterial({
            color: color,
            depthTest: false,
            transparent: true,
            opacity: 0.8
        }),
        mesh: THREE.Mesh = new THREE.Mesh( geometry, material ),
        [x, y, z] = coordinates;

    mesh.position.set(x, y, z);
    mesh.name = name;

    return mesh
}

export function Visualiser() {
    const {pathData: data,
        pathParameters,
        setPathParameters
    }: PathDataContextInterface = usePathContext();

    const mountRef: RefObject<HTMLDivElement|null> = useRef<HTMLDivElement>(null),
        cameraRef = useRef<THREE.PerspectiveCamera | null>(null),
        rendererRef = useRef<THREE.WebGLRenderer | null>(null),
        stageGroupRef = useRef<THREE.Group | null>(null),
        [visualiserWidth, visualiserHeight] = [ 1200, 800];

    const loadObj = async (
        stageGroup: THREE.Group,
        camera: THREE.PerspectiveCamera,
        controls: OrbitControls
    ): Promise<void> => {
        try{
            const objLoader: OBJLoader = new OBJLoader(),
                object = await objLoader.loadAsync( '/environment.obj' );

            stageGroup.add(object);

            const box = new THREE.Box3().setFromObject(object);
            const center = new THREE.Vector3();
            box.getCenter(center);

            camera.position.set(0, 1500, 2000);
            controls.target.set(0, 0, 0);
            controls.update();
        }catch (error) {
            console.error('Error loading OBJ:', error);
        }
    }

    // SET UP THREE JS ENVITONMENT
    useEffect(() => {
        const scene: THREE.Scene = new THREE.Scene(),
            camera: THREE.PerspectiveCamera = new THREE.PerspectiveCamera(40, visualiserWidth/visualiserHeight, 0.1, 5000 ),
            renderer: THREE.WebGLRenderer = new THREE.WebGLRenderer();

        scene.background = new THREE.Color('#000000');
        renderer.setSize( visualiserWidth, visualiserHeight );

        cameraRef.current = camera;
        rendererRef.current = renderer;

        if(mountRef.current) {
            mountRef.current.appendChild(renderer.domElement);
        }

        const ambientLight: THREE.AmbientLight = new THREE.AmbientLight('green');
        scene.add(ambientLight);

        const stageGroup: THREE.Group = new THREE.Group();
        stageGroup.rotation.x = -Math.PI / 2; //Add it to the group and flip by x axis to match the GLB file orientation
        scene.add(stageGroup);
        stageGroupRef.current = stageGroup;

        const controls: OrbitControls = new OrbitControls( camera, renderer.domElement );
        loadObj(stageGroup, camera, controls);

        function animate(): void {
            requestAnimationFrame(animate);
            controls.update();
            renderer.render( scene, camera );
        }

        animate();

        return () => {
            if (mountRef.current) {
                mountRef.current.removeChild(renderer.domElement);
            }

            renderer.dispose();
        };
    }, []);


    const onMouseDown = useCallback((event: MouseEvent) => {
        const camera = cameraRef.current;
        const renderer = rendererRef.current;
        const group = stageGroupRef.current;

        if (!camera || !renderer || !group) return;

        const rect = (event.target as HTMLElement).getBoundingClientRect(),
            mouse = new THREE.Vector2(
                ((event.clientX - rect.left) / rect.width) * 2 - 1,
                -((event.clientY - rect.top) / rect.height) * 2 + 1
            )

        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(mouse, camera);

        const intersects = raycaster.intersectObject(group, true);

        if (intersects.length > 0) {
            const intersection = intersects[0];
            const point = intersection.point.clone();

            group.worldToLocal(point);

            if (intersection.face) {
                const localNormal = intersection.face.normal.clone();
                point.add(localNormal.multiplyScalar(20));
            }

            const coordinates: number[] = [point.x, point.y, point.z];

            setPathParameters((prev: PathParamsState) => {
                if (!prev.startPoint) return { ...prev, startPoint: coordinates };
                if (!prev.endPoint) return { ...prev, endPoint: coordinates };

                return {...prev}
            });
        }
    }, [setPathParameters]);

    // ADD MOUSE CLICK LISTENER TO THE CANVAS
    useEffect(() => {
        const canvas = rendererRef.current?.domElement;
        if (!canvas) return;

        canvas.addEventListener('mousedown', onMouseDown);

        return () => canvas.removeEventListener('mousedown', onMouseDown);
    }, [onMouseDown]);

    // CREATE MARKERS AND PATH LINE
    useEffect(() => {
        const group = stageGroupRef.current;

        if (!group) return;

        ['pathLine', 'startMarker', 'endMarker'].forEach(name => {
            const obj = group.getObjectByName(name);
            if (obj) group.remove(obj);
        });

        if (pathParameters.startPoint) {
            const meshObject = createMarker('yellow', pathParameters.startPoint, 'startMarker');
            group.add(meshObject);
        }

        if (pathParameters.endPoint) {
            const meshObject = createMarker('red', pathParameters.endPoint, 'endMarker');
            group.add(meshObject);
        }

        if(data) { //We still want to run cleanup login if data is null.
            const splinePoints: THREE.Vector3[] = data.spline.map(({x, y, z}: {x: number, y: number, z: number}) => {
                return new THREE.Vector3(x, y, z)
            });

            const pathGeometry: THREE.BufferGeometry = new THREE.BufferGeometry().setFromPoints(splinePoints),
                pathMaterial: THREE.LineBasicMaterial = new THREE.LineBasicMaterial({
                    color: 'red',
                    linewidth: 5,
                    //Just to see it around corners and not hidden by the mesh
                    depthTest: false,
                    transparent: true,
                    opacity: 0.8
                });

            const pathLine: THREE.Line = new THREE.Line(pathGeometry, pathMaterial);
            pathLine.name = 'pathLine';
            group.add(pathLine);
        }

    }, [data, pathParameters]);

    return (
        <div ref={mountRef} className="w-full mx-auto" />
    )
}
