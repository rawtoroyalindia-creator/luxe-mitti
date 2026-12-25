"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import {
  Sun,
  Moon,
  Lock,
  Trash2,
  RotateCcw,
  Layers,
  Square,
  Frame,
  Lamp,
  Armchair,
  Trees,
  Download,
  X,
  Check,
  Sparkles,
  RotateCw,
} from "lucide-react";

type Category = "glass" | "wall" | "floor" | "ceiling" | "lamp" | "sofa" | "bed" | "table" | "plant";

type BuildItem = {
  id: string;
  name: string;
  category: Category;
  color: string;
  shape?: "square" | "round" | "arch" | "hex" | "oval" | "tall" | "curved";
  roughness?: number;
  metalness?: number;
  texture?: "solid" | "marble" | "wood" | "fabric" | "stone";
  pro?: boolean;
};

// --- 56 LUXURY WALL COLORS ---
const WALL_PALETTE: [string, string, boolean?][] = [
  ["Warm Ivory", "#f4ede1"], ["Sand Beige", "#dfd2c0"], ["Cream Linen", "#efe8dc"],
  ["Soft Almond", "#e5d5c3"], ["Champagne Mist", "#e9decb"], ["Porcelain White", "#f7f5f0"],
  ["Soft Sage", "#b7c1b4"], ["Olive Moss", "#5e6e58"], ["Eucalyptus", "#93a89a"],
  ["Terracotta Clay", "#b87a62"], ["Dusty Rose", "#cfa7a1"], ["Warm Taupe", "#a99888"],
  ["Greige", "#beb5a9"], ["Muted Ochre", "#c9a66b"], ["Sunlit Sand", "#e0c699"],
  ["Soft Slate", "#8e9aa3"], ["Mist Blue", "#b8c7d1"], ["Powder Sky", "#cfe0ea"],
  ["Pale Lavender", "#d5cde0"], ["Antique Pearl", "#ebe4d8"], ["Blush Plaster", "#e6c9c0"],
  ["Raw Putty", "#c8beae"], ["Cocoa Dust", "#8c7566"], ["Desert Rose", "#c48b78"],
  // PRO LUXURY SHADES
  ["Royal Sapphire", "#0f4c75", true], ["Deep Navy Velvet", "#14243e", true],
  ["Midnight Teal", "#0e3b43", true], ["Emerald Jewel", "#1b4332", true],
  ["Forest Pine", "#243b2e", true], ["Sculptural Crimson", "#6d1b1b", true],
  ["Burgundy Wine", "#4e1a26", true], ["Burnt Sienna", "#8f4128", true],
  ["Obsidian Black", "#1a1a1c", true], ["Charcoal Graphite", "#2c2e31", true],
  ["Espresso Brown", "#362720", true], ["Antique Gold", "#b89246", true],
  ["Brushed Champagne", "#c9b07a", true], ["Copper Glow", "#a45a3d", true],
  ["Imperial Plum", "#3d233a", true], ["Peacock Blue", "#134e6f", true],
  ["Cobalt Silk", "#1f4e8c", true], ["Jade Imperial", "#2b6e58", true],
  ["Smoked Amber", "#8a5a30", true], ["Bronze Patina", "#5e4b3c", true],
  ["Velvet Indigo", "#232a4f", true], ["Venetian Rust", "#7a3022", true],
  ["Storm Blue", "#32495e", true], ["Obsidian Teal", "#152c30", true],
  ["Rose Gold Satin", "#b7827b", true], ["Warm Graphite", "#3d3935", true],
  ["Bordeaux Velvet", "#5b1f2c", true], ["Deep Moss", "#2c3d2f", true],
  ["Canyon Red", "#8c372a", true], ["Royal Ochre", "#a8762c", true],
  ["Ivory Metallic", "#e3dac9", true], ["Platinum Silk", "#c8c6c1", true],
];

// --- 30 FLOOR & CEILING MATERIALS/SHAPES ---
const FLOOR_MATERIALS: [string, string, BuildItem["texture"], number, number, boolean?][] = [
  ["Ivory Marble", "#efeae1", "marble", 0.14, 0.08],
  ["Warm Oak Wood", "#a47e54", "wood", 0.58, 0.04],
  ["Travertine Stone", "#d7cab7", "stone", 0.52, 0.04],
  ["Clay Terracotta", "#b67358", "stone", 0.7, 0.02],
  ["Light Ash Wood", "#ccb496", "wood", 0.62, 0.03],
  ["Sandstone Matte", "#d9c8ae", "stone", 0.68, 0.02],
  ["Nero Gold Marble", "#1d1d20", "marble", 0.1, 0.24, true],
  ["Calacatta Gold", "#f3efe8", "marble", 0.12, 0.14, true],
  ["Herringbone Walnut", "#4a3324", "wood", 0.38, 0.08, true],
  ["Emerald Terrazzo", "#1f473d", "marble", 0.18, 0.12, true],
  ["Sapphire Marble", "#1a3552", "marble", 0.14, 0.16, true],
  ["Charcoal Slate", "#2d3033", "stone", 0.6, 0.05, true],
];

const GLASS_TYPES: [string, string, BuildItem["shape"], boolean?][] = [
  ["Clear Square Window", "#dff3ff", "square"],
  ["Clear Arch Window", "#dff3ff", "arch"],
  ["Round Porthole Glass", "#d9f0ff", "round"],
  ["Bronze Tinted Square", "#9c8568", "square"],
  ["Bronze Arch Frame", "#9c8568", "arch"],
  ["Smoked Grey Glass", "#6d767d", "square"],
  ["Ocean Blue Panoramic", "#1c6ea4", "square", true],
  ["Ocean Blue Arch", "#1c6ea4", "arch", true],
  ["Emerald Crystal Glass", "#236b54", "square", true],
  ["Frosted Privacy Glass", "#e8ecef", "square", true],
  ["Black Mullion Grid", "#b9d7e8", "square", true],
  ["Gold Mullion Arch", "#efe3c6", "arch", true],
  ["Round Royal Skylight", "#c8e6ff", "round", true],
  ["Tall Villa Glass", "#cfe9fa", "tall", true],
  ["Fluted Ribbed Glass", "#dbe7ed", "square", true],
];

const CATALOG: BuildItem[] = [
  // 56 WALLS
  ...WALL_PALETTE.map(([name, color, pro], i) => ({
    id: `w-${i}`,
    name,
    category: "wall" as Category,
    color,
    shape: (i % 4 === 0 ? "arch" : "square") as BuildItem["shape"],
    roughness: pro ? 0.52 : 0.82,
    metalness: name.includes("Gold") || name.includes("Metallic") || name.includes("Copper") ? 0.72 : 0.04,
    pro: !!pro,
  })),

  // 30 WINDOWS & GLASS (15 styles × 2 frame styles)
  ...GLASS_TYPES.map(([name, color, shape, pro], i) => ({
    id: `g-${i}`,
    name,
    category: "glass" as Category,
    color,
    shape,
    roughness: name.includes("Frosted") ? 0.45 : 0.05,
    metalness: 0.15,
    pro: !!pro,
  })),
  ...GLASS_TYPES.map(([name, color, shape, pro], i) => ({
    id: `gg-${i}`,
    name: `Gold ${name}`,
    category: "glass" as Category,
    color,
    shape,
    roughness: 0.06,
    metalness: 0.2,
    pro: i > 2 ? true : !!pro,
  })),

  // 36 FLOORS (Square, Round, Hex variations)
  ...FLOOR_MATERIALS.flatMap(([name, color, texture, roughness, metalness, pro], i) => [
    { id: `f-sq-${i}`, name: `${name} (Square)`, category: "floor" as Category, color, texture, shape: "square" as const, roughness, metalness, pro: !!pro },
    { id: `f-rd-${i}`, name: `${name} (Round)`, category: "floor" as Category, color, texture, shape: "round" as const, roughness, metalness, pro: !!pro },
    { id: `f-hx-${i}`, name: `${name} (Hex)`, category: "floor" as Category, color, texture, shape: "hex" as const, roughness, metalness, pro: i >= 3 ? true : !!pro },
  ]),

  // 18 CEILINGS (Flat, Coffered, Round Dome)
  ...FLOOR_MATERIALS.slice(0, 6).flatMap(([name, color], i) => [
    { id: `c-sq-${i}`, name: `Cove ${name}`, category: "ceiling" as Category, color, shape: "square" as const, roughness: 0.78, pro: i >= 3 },
    { id: `c-rd-${i}`, name: `Round Dome ${name}`, category: "ceiling" as Category, color, shape: "round" as const, roughness: 0.65, pro: true },
    { id: `c-hx-${i}`, name: `Tray ${name}`, category: "ceiling" as Category, color, shape: "hex" as const, roughness: 0.7, pro: true },
  ]),

  // 20 LUXURY LAMPS
  ...[
    ["Gold Table Lamp", "#c6a15b", "square", false],
    ["Ivory Ceramic Lamp", "#f2ece1", "round", false],
    ["Arc Gold Floor Lamp", "#d4af6a", "tall", false],
    ["Minimal Floor Globe", "#fff2d1", "tall", false],
    ["Wall Brass Sconce", "#c6a15b", "arch", false],
    ["Royal Crystal Chandelier", "#fff7e0", "round", true],
    ["Double Ring Chandelier", "#d4af6a", "round", true],
    ["Cascading Glass Drop", "#e6f2ff", "round", true],
    ["Sculpted Brass Pendant", "#c6a15b", "oval", true],
    ["Emerald Shade Lamp", "#1f4d3f", "square", true],
    ["Sapphire Glass Pendant", "#1c4d7a", "round", true],
    ["Crimson Velvet Shade", "#7a1f24", "square", true],
    ["Obsidian Modern Torch", "#222225", "tall", true],
    ["Rose Gold Halo", "#c78e82", "round", true],
    ["Lotus Ceiling Light", "#f7e3ba", "round", true],
    ["Linear Dining Bar", "#c6a15b", "square", true],
    ["Alabaster Wall Light", "#f5efe6", "arch", true],
    ["Art Deco Pillar Lamp", "#c6a15b", "tall", true],
    ["Amber Glow Lantern", "#d9923b", "round", true],
    ["Pearl Cluster Light", "#f2efe9", "round", true],
  ].map(([name, color, shape, pro], i) => ({
    id: `l-${i}`,
    name: name as string,
    category: "lamp" as Category,
    color: color as string,
    shape: shape as BuildItem["shape"],
    pro: pro as boolean,
  })),

  // 24 SOFAS
  ...[
    ["Ivory Curved Sofa", "#f3ece0", "curved", false],
    ["Warm Beige Lounge", "#dfd2c0", "square", false],
    ["Sage Velvet Sofa", "#7f8f79", "curved", false],
    ["Sand Linen 3-Seater", "#d4c3aa", "square", false],
    ["Clay Terracotta", "#b87a62", "curved", false],
    ["Blush Boucle", "#e0c2ba", "curved", true],
    ["Royal Sapphire Velvet", "#124970", "curved", true],
    ["Deep Emerald Tufted", "#1b4d3e", "curved", true],
    ["Sculptural Crimson", "#7a2328", "curved", true],
    ["Obsidian Leather", "#1f1f22", "square", true],
    ["Cognac Saddle Leather", "#8a4b2a", "square", true],
    ["Mustard Gold Velvet", "#b88a34", "curved", true],
    ["Dusty Mauve Lounge", "#9e7c85", "curved", true],
    ["Teal Cloud Sofa", "#1f5a63", "curved", true],
    ["Charcoal Boucle", "#3a3c40", "curved", true],
    ["Champagne Silk", "#e3d6be", "curved", true],
    ["Olive Chesterfield", "#4e5c44", "square", true],
    ["Plum Royal Sofa", "#4a253d", "curved", true],
    ["Slate Minimalist", "#56636e", "square", true],
    ["Pearl Shell Loveseat", "#f0ebe4", "curved", true],
    ["Copper Rust Sofa", "#94432f", "curved", true],
    ["Midnight Blue Sectional", "#172b45", "square", true],
    ["Pistachio Velvet", "#9ab091", "curved", true],
    ["Espresso Lounge", "#3b2c23", "square", true],
  ].map(([name, color, shape, pro], i) => ({
    id: `s-${i}`,
    name: name as string,
    category: "sofa" as Category,
    color: color as string,
    shape: shape as BuildItem["shape"],
    texture: "fabric" as const,
    pro: pro as boolean,
  })),

  // 20 BEDS
  ...[
    ["Ivory King Bed", "#f4efe6", "square", false],
    ["Sand Linen Bed", "#dfd2c0", "square", false],
    ["Warm Taupe Bed", "#a89888", "square", false],
    ["Sage Canopy Bed", "#7f8f79", "arch", false],
    ["Royal Blue Wave Bed", "#12527c", "arch", true],
    ["Emerald Velvet King", "#1d4f40", "arch", true],
    ["Crimson Palace Bed", "#6e1d22", "arch", true],
    ["Obsidian Luxury Bed", "#202024", "square", true],
    ["Champagne Silk Bed", "#e3d4b8", "arch", true],
    ["Blush Tufted Bed", "#dfb9b2", "arch", true],
    ["Midnight Navy Bed", "#16263d", "arch", true],
    ["Cognac Leather Bed", "#804829", "square", true],
    ["Teal Cloud Bed", "#1e5961", "arch", true],
    ["Charcoal Platform", "#333538", "square", true],
    ["Pearl Round Bed", "#efeae1", "round", true],
    ["Gold Trim Royal Bed", "#d1b379", "arch", true],
    ["Plum Velvet King", "#47253a", "arch", true],
    ["Olive Matte Bed", "#50614b", "square", true],
    ["Terracotta Boho Bed", "#b06d53", "square", true],
    ["Espresso Wood Bed", "#3d2d22", "square", true],
  ].map(([name, color, shape, pro], i) => ({
    id: `b-${i}`,
    name: name as string,
    category: "bed" as Category,
    color: color as string,
    shape: shape as BuildItem["shape"],
    texture: "fabric" as const,
    pro: pro as boolean,
  })),

  // 20 TABLES & OTTOMANS
  ...[
    ["Round Marble Coffee Table", "#ece7df", "round", false],
    ["Oak Square Side Table", "#a47e54", "square", false],
    ["Sage Round Ottoman", "#8c9c87", "round", false],
    ["Ivory Boucle Pouf", "#f0ebe3", "round", false],
    ["Travertine Oval Table", "#d6cab8", "oval", false],
    ["Nero Gold Marble Table", "#1f1f22", "round", true],
    ["Calacatta Gold Dining", "#f5f1e9", "square", true],
    ["Emerald Marble Table", "#1d4a3f", "round", true],
    ["Sapphire Glass Table", "#1a4d75", "round", true],
    ["Brushed Brass Console", "#c6a15b", "square", true],
    ["Dark Walnut Table", "#4a3324", "oval", true],
    ["Sculptural Arch Table", "#e5dcd0", "arch", true],
    ["Crimson Accent Pouf", "#8a2c2f", "round", true],
    ["Copper Drum Table", "#a86142", "round", true],
    ["Black Slate Coffee", "#2a2d30", "square", true],
    ["Gold Pedestal Table", "#c6a15b", "round", true],
    ["Pearl Hex Side Table", "#ede7dc", "hex", true],
    ["Smoked Glass Coffee", "#606970", "round", true],
    ["Fluted Cream Table", "#e8dfd2", "round", true],
    ["Royal Blue Ottoman", "#1a4a6e", "round", true],
  ].map(([name, color, shape, pro], i) => ({
    id: `t-${i}`,
    name: name as string,
    category: "table" as Category,
    color: color as string,
    shape: shape as BuildItem["shape"],
    texture: String(name).includes("Wood") || String(name).includes("Walnut") ? ("wood" as const) : ("marble" as const),
    pro: pro as boolean,
  })),

  // 36 TREES & GARDEN PLANTS
  ...[
    ["Olive Indoor Tree", "#5f7054", "tall", false],
    ["Fiddle Leaf Fig", "#3e5c3a", "tall", false],
    ["Areca Palm", "#4c7542", "tall", false],
    ["Monstera Potted", "#2f5734", "round", false],
    ["Snake Plant", "#496949", "tall", false],
    ["White Orchid Vase", "#f2efe9", "round", false],
    ["Eucalyptus Stem", "#7b9687", "tall", false],
    ["Boxwood Topiary", "#3a6136", "round", false],
    ["Fern Hanging Pot", "#477344", "round", false],
    ["Bamboo Cluster", "#608046", "tall", false],
    ["Royal Cypress", "#2d4f33", "tall", true],
    ["Golden Bonsai Tree", "#4b6938", "round", true],
    ["Cherry Blossom Tree", "#e8b7c0", "tall", true],
    ["Weeping Willow", "#567549", "tall", true],
    ["Maple Autumn Tree", "#a6452b", "tall", true],
    ["White Blossom Branch", "#f0ece4", "tall", true],
    ["Bird of Paradise", "#315c36", "tall", true],
    ["Rubber Plant Dark", "#263829", "tall", true],
    ["Jade Bonsai", "#4c7a49", "round", true],
    ["Mediterranean Lemon", "#597d3b", "tall", true],
    ["Lavender Planter", "#8d79a8", "round", true],
    ["Rose Bush Ivory", "#ede7dc", "round", true],
    ["Rose Bush Crimson", "#8a222b", "round", true],
    ["Dracaena Marginata", "#41633b", "tall", true],
    ["Kentia Royal Palm", "#355e32", "tall", true],
    ["Magnolia Tree", "#486143", "tall", true],
    ["Cedar Hedge", "#2d4a31", "square", true],
    ["Hydrangea Cream", "#e8e3d5", "round", true],
    ["Bougainvillea Pink", "#b8446b", "tall", true],
    ["Pampas Grass Gold", "#d9c59a", "tall", true],
    ["Juniper Sculpture", "#3c5c43", "round", true],
    ["Silver Birch", "#76876a", "tall", true],
    ["Japanese Pine", "#2a4a35", "round", true],
    ["Red Maple Bonsai", "#8f2c24", "round", true],
    ["Peace Lily Pot", "#e6ebe1", "round", true],
    ["Succulent Bowl", "#6c8a6c", "round", true],
  ].map(([name, color, shape, pro], i) => ({
    id: `p-${i}`,
    name: name as string,
    category: "plant" as Category,
    color: color as string,
    shape: shape as BuildItem["shape"],
    pro: pro as boolean,
  })),
];

const CATEGORIES: { id: Category; label: string; icon: typeof Layers }[] = [
  { id: "glass", label: "Glass & Windows", icon: Frame },
  { id: "wall", label: "Wall Colors", icon: Square },
  { id: "floor", label: "Floors", icon: Layers },
  { id: "ceiling", label: "Ceilings", icon: Sparkles },
  { id: "lamp", label: "Luxury Lamps", icon: Lamp },
  { id: "sofa", label: "Sofas", icon: Armchair },
  { id: "bed", label: "Beds", icon: Armchair },
  { id: "table", label: "Tables", icon: Layers },
  { id: "plant", label: "Trees & Plants", icon: Trees },
];

// Procedural Canvas Texture generator for realistic marble/wood/fabric look
function makeTexture(type: BuildItem["texture"], hex: string): THREE.CanvasTexture | null {
  if (!type || type === "solid") return null;
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = hex;
  ctx.fillRect(0, 0, size, size);

  if (type === "marble") {
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    for (let i = 0; i < 8; i++) {
      ctx.lineWidth = 1 + (i % 3);
      ctx.beginPath();
      ctx.moveTo(Math.random() * size, 0);
      ctx.bezierCurveTo(
        Math.random() * size, size * 0.35,
        Math.random() * size, size * 0.65,
        Math.random() * size, size
      );
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(198,161,91,0.22)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, size * 0.4);
    ctx.bezierCurveTo(size * 0.3, size * 0.2, size * 0.7, size * 0.8, size, size * 0.5);
    ctx.stroke();
  } else if (type === "wood") {
    ctx.fillStyle = "rgba(0,0,0,0.08)";
    for (let y = 0; y < size; y += 6) {
      ctx.fillRect(0, y, size, 1.5);
    }
    ctx.strokeStyle = "rgba(255,255,255,0.07)";
    for (let y = 0; y < size; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y);
      ctx.stroke();
    }
  } else if (type === "stone") {
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)";
      ctx.fillRect(Math.random() * size, Math.random() * size, 2, 2);
    }
  } else if (type === "fabric") {
    ctx.fillStyle = "rgba(255,255,255,0.05)";
    for (let y = 0; y < size; y += 4) ctx.fillRect(0, y, size, 1);
    ctx.fillStyle = "rgba(0,0,0,0.04)";
    for (let x = 0; x < size; x += 4) ctx.fillRect(x, 0, 1, size);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export default function StudioPage() {
  const mountRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const placedObjectsRef = useRef<THREE.Object3D[]>([]);
  const ambientRef = useRef<THREE.AmbientLight | null>(null);
  const sunRef = useRef<THREE.DirectionalLight | null>(null);

  const [activeCategory, setActiveCategory] = useState<Category>("wall");
  const [selectedItem, setSelectedItem] = useState<BuildItem>(CATALOG[0]);
  const [rotationDeg, setRotationDeg] = useState(0);
  const [isNight, setIsNight] = useState(false);
  const [isDeleteMode, setIsDeleteMode] = useState(false);
  const [placedCount, setPlacedCount] = useState(0);
  const [showProModal, setShowProModal] = useState(false);
  const [proFeatureName, setProFeatureName] = useState("");
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("yearly");

  const selectedItemRef = useRef(selectedItem);
  const rotationRef = useRef(rotationDeg);
  const isDeleteModeRef = useRef(isDeleteMode);
  useEffect(() => { selectedItemRef.current = selectedItem; }, [selectedItem]);
  useEffect(() => { rotationRef.current = rotationDeg; }, [rotationDeg]);
  useEffect(() => { isDeleteModeRef.current = isDeleteMode; }, [isDeleteMode]);

  const visibleItems = useMemo(
    () => CATALOG.filter((i) => i.category === activeCategory),
    [activeCategory]
  );

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#ece5d9");
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      120
    );
    camera.position.set(8.5, 6.8, 9.5);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      preserveDrawingBuffer: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controls.minDistance = 2;
    controls.maxDistance = 22;
    controls.update();

    const ambient = new THREE.AmbientLight("#fff8ec", 0.55);
    scene.add(ambient);
    ambientRef.current = ambient;

    const sun = new THREE.DirectionalLight("#fff1d4", 1.9);
    sun.position.set(9, 13, 7);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -9;
    sun.shadow.camera.right = 9;
    sun.shadow.camera.top = 9;
    sun.shadow.camera.bottom = -9;
    sun.shadow.bias = -0.0004;
    scene.add(sun);
    sunRef.current = sun;

    // Empty 10x10 Grid Ground
    const grid = new THREE.GridHelper(10, 10, "#b88d3b", "#cfc3b0");
    grid.position.y = 0.005;
    scene.add(grid);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 10),
      new THREE.MeshStandardMaterial({ color: "#e5dccd", roughness: 0.94 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const buildObject = (item: BuildItem, x: number, z: number, deg: number): THREE.Object3D => {
      const group = new THREE.Group();
      const goldMat = new THREE.MeshStandardMaterial({ color: "#c6a15b", roughness: 0.22, metalness: 0.9 });
      const darkMat = new THREE.MeshStandardMaterial({ color: "#201e1c", roughness: 0.35, metalness: 0.78 });
      const tex = makeTexture(item.texture, item.color);
      const mainMat = new THREE.MeshStandardMaterial({
        color: tex ? "#ffffff" : item.color,
        map: tex ?? undefined,
        roughness: item.roughness ?? 0.6,
        metalness: item.metalness ?? 0.05,
      });

      if (item.category === "floor") {
        let geo: THREE.BufferGeometry = new THREE.BoxGeometry(0.99, 0.08, 0.99);
        if (item.shape === "round") geo = new THREE.CylinderGeometry(0.5, 0.5, 0.08, 36);
        if (item.shape === "hex") geo = new THREE.CylinderGeometry(0.54, 0.54, 0.08, 6);
        const mesh = new THREE.Mesh(geo, mainMat);
        mesh.position.y = 0.04;
        mesh.receiveShadow = true;
        group.add(mesh);
      } else if (item.category === "ceiling") {
        let geo: THREE.BufferGeometry = new THREE.BoxGeometry(1.0, 0.12, 1.0);
        if (item.shape === "round") geo = new THREE.CylinderGeometry(0.55, 0.55, 0.12, 36);
        if (item.shape === "hex") geo = new THREE.CylinderGeometry(0.58, 0.58, 0.12, 6);
        const slab = new THREE.Mesh(geo, mainMat);
        slab.position.y = 2.05;
        slab.castShadow = true;
        slab.receiveShadow = true;
        const glow = new THREE.Mesh(
          new THREE.BoxGeometry(0.75, 0.02, 0.75),
          new THREE.MeshBasicMaterial({ color: "#ffe7b5" })
        );
        glow.position.y = 1.98;
        group.add(slab, glow);
      } else if (item.category === "wall") {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(0.99, 1.95, 0.14), mainMat);
        panel.position.y = 0.975;
        panel.castShadow = true;
        panel.receiveShadow = true;
        const trimBottom = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.08, 0.16), goldMat);
        trimBottom.position.y = 0.04;
        const trimTop = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.06, 0.16), goldMat);
        trimTop.position.y = 1.95;
        group.add(panel, trimBottom, trimTop);

        if (item.shape === "arch") {
          const archRim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.03, 12, 28, Math.PI), goldMat);
          archRim.position.set(0, 1.25, 0.08);
          group.add(archRim);
        }
      } else if (item.category === "glass") {
        const frameMat = item.name.includes("Gold") ? goldMat : darkMat;
        const glassMat = new THREE.MeshPhysicalMaterial({
          color: item.color,
          transparent: true,
          opacity: item.name.includes("Frosted") ? 0.68 : 0.3,
          roughness: item.roughness ?? 0.05,
          metalness: item.metalness ?? 0.15,
          clearcoat: 1,
          reflectivity: 0.95,
        });
        if (item.shape === "round") {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.04, 16, 36), frameMat);
          ring.position.y = 1.1;
          const pane = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.41, 0.04, 36), glassMat);
          pane.rotation.x = Math.PI / 2;
          pane.position.y = 1.1;
          group.add(ring, pane);
        } else {
          const h = item.shape === "tall" ? 2.2 : 1.9;
          const pane = new THREE.Mesh(new THREE.BoxGeometry(0.92, h - 0.1, 0.04), glassMat);
          pane.position.y = h / 2;
          const top = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.06, 0.1), frameMat);
          top.position.y = h - 0.03;
          const bot = top.clone();
          bot.position.y = 0.03;
          const left = new THREE.Mesh(new THREE.BoxGeometry(0.06, h, 0.1), frameMat);
          left.position.set(-0.47, h / 2, 0);
          const right = left.clone();
          right.position.x = 0.47;
          group.add(pane, top, bot, left, right);
        }
      } else if (item.category === "lamp") {
        const bulb = new THREE.MeshStandardMaterial({ color: "#fff4d6", emissive: "#ffd27d", emissiveIntensity: 1.9 });
        if (item.name.includes("Chandelier") || item.name.includes("Pendant") || item.name.includes("Ring") || item.name.includes("Halo")) {
          const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.7, 12), goldMat);
          rod.position.y = 1.75;
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.03, 14, 36), goldMat);
          ring.rotation.x = Math.PI / 2;
          ring.position.y = 1.4;
          const light = new THREE.PointLight("#ffd691", 1.8, 6, 1.6);
          light.position.y = 1.3;
          group.add(rod, ring, light);
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2;
            const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.055), bulb);
            c.position.set(Math.cos(a) * 0.32, 1.34, Math.sin(a) * 0.32);
            group.add(c);
          }
        } else {
          const h = item.shape === "tall" ? 1.55 : 0.65;
          const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.07, 24), goldMat);
          base.position.y = 0.035;
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, h, 16), goldMat);
          pole.position.y = h / 2 + 0.05;
          const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.24, 24), bulb);
          shade.position.y = h + 0.1;
          const light = new THREE.PointLight("#ffd691", 1.3, 5, 1.8);
          light.position.y = h + 0.12;
          group.add(base, pole, shade, light);
        }
      } else if (item.category === "sofa") {
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.34, 0.72), mainMat);
        seat.position.y = 0.24;
        seat.castShadow = true;
        const back = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.5, 0.18), mainMat);
        back.position.set(0, 0.56, -0.27);
        back.castShadow = true;
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.07, 0.68), goldMat);
        base.position.y = 0.035;
        const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.09), new THREE.MeshStandardMaterial({ color: "#f5efe6", roughness: 0.9 }));
        cushion.position.set(-0.22, 0.5, -0.14);
        cushion.rotation.x = -0.2;
        group.add(seat, back, base, cushion);
      } else if (item.category === "bed") {
        const whiteSheet = new THREE.MeshStandardMaterial({ color: "#f5f1ea", roughness: 0.88 });
        const woodLeg = new THREE.MeshStandardMaterial({ color: "#4a3324", roughness: 0.55 });

        if (item.shape === "round") {
          const base = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.65, 0.16, 36), mainMat);
          base.position.y = 0.08;
          const mattress = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.24, 36), whiteSheet);
          mattress.position.y = 0.26;
          mattress.castShadow = true;
          const backArc = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.08, 12, 24, Math.PI), mainMat);
          backArc.position.set(0, 0.45, -0.1);
          backArc.rotation.y = Math.PI / 2;
          const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.22, 16), mainMat);
          p1.rotation.z = Math.PI / 2;
          p1.position.set(-0.18, 0.42, -0.25);
          const p2 = p1.clone();
          p2.position.x = 0.18;
          group.add(base, mattress, backArc, p1, p2);
        } else if (item.shape === "arch") {
          const frame = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.16, 1.24), mainMat);
          frame.position.y = 0.08;
          const mattress = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.26, 1.14), whiteSheet);
          mattress.position.y = 0.26;
          mattress.castShadow = true;
          const headRect = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.48, 0.1), mainMat);
          headRect.position.set(0, 0.34, -0.57);
          const headArch = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.1, 28, 1, false, 0, Math.PI), mainMat);
          headArch.rotation.z = Math.PI / 2;
          headArch.rotation.y = Math.PI / 2;
          headArch.position.set(0, 0.58, -0.57);
          const archRim = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.025, 10, 28, Math.PI), goldMat);
          archRim.position.set(0, 0.58, -0.52);
          const pillowL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.2), mainMat);
          pillowL.position.set(-0.22, 0.43, -0.38);
          const pillowR = pillowL.clone();
          pillowR.position.x = 0.22;
          group.add(frame, mattress, headRect, headArch, archRim, pillowL, pillowR);
        } else if (item.shape === "tall") {
          const frame = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.16, 1.22), mainMat);
          frame.position.y = 0.14;
          const mattress = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.24, 1.12), whiteSheet);
          mattress.position.y = 0.3;
          mattress.castShadow = true;
          const head = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.65, 0.08), mainMat);
          head.position.set(0, 0.45, -0.56);
          group.add(frame, mattress, head);

          const postCoords = [[-0.48, -0.56], [0.48, -0.56], [-0.48, 0.56], [0.48, 0.56]];
          postCoords.forEach(([px, pz]) => {
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.45, 12), goldMat);
            post.position.set(px, 0.725, pz);
            post.castShadow = true;
            group.add(post);
          });
          const topBarF = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.04, 0.04), goldMat);
          topBarF.position.set(0, 1.45, 0.56);
          const topBarB = topBarF.clone();
          topBarB.position.z = -0.56;
          const topBarL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 1.16), goldMat);
          topBarL.position.set(-0.48, 1.45, 0);
          const topBarR = topBarL.clone();
          topBarR.position.x = 0.48;
          group.add(topBarF, topBarB, topBarL, topBarR);
        } else {
          const base = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.12, 1.28), mainMat);
          base.position.y = 0.18;
          const legCoords = [[-0.45, -0.54], [0.45, -0.54], [-0.45, 0.54], [0.45, 0.54]];
          legCoords.forEach(([lx, lz]) => {
            const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.025, 0.12, 10), woodLeg);
            leg.position.set(lx, 0.06, lz);
            group.add(leg);
          });
          const mattress = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.24, 1.12), whiteSheet);
          mattress.position.y = 0.34;
          mattress.castShadow = true;
          const head = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.58, 0.12), mainMat);
          head.position.set(0, 0.45, -0.58);
          const blanket = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.26, 0.56), mainMat);
          blanket.position.set(0, 0.35, 0.26);
          group.add(base, mattress, head, blanket);
        }
      } else if (item.category === "table") {
        if (item.name.includes("Ottoman") || item.name.includes("Pouf")) {
          const pouf = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.34, 28), mainMat);
          pouf.position.y = 0.17;
          pouf.castShadow = true;
          group.add(pouf);
        } else {
          const topGeo =
            item.shape === "square"
              ? new THREE.BoxGeometry(0.84, 0.06, 0.84)
              : item.shape === "hex"
              ? new THREE.CylinderGeometry(0.46, 0.46, 0.06, 6)
              : new THREE.CylinderGeometry(0.44, 0.44, 0.06, 36);
          const top = new THREE.Mesh(topGeo, mainMat);
          top.position.y = 0.38;
          top.castShadow = true;
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.35, 24), goldMat);
          leg.position.y = 0.175;
          leg.castShadow = true;
          group.add(top, leg);
        }
      } else if (item.category === "plant") {
        const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.28, 20), new THREE.MeshStandardMaterial({ color: "#dfd5c7", roughness: 0.6 }));
        pot.position.y = 0.14;
        pot.castShadow = true;
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, item.shape === "tall" ? 0.78 : 0.35, 10), new THREE.MeshStandardMaterial({ color: "#6b4c35", roughness: 0.9 }));
        trunk.position.y = item.shape === "tall" ? 0.62 : 0.38;
        const leafMat = new THREE.MeshStandardMaterial({ color: item.color, roughness: 0.75 });
        const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(item.shape === "tall" ? 0.36 : 0.28, 1), leafMat);
        crown.position.y = item.shape === "tall" ? 1.05 : 0.56;
        crown.castShadow = true;
        group.add(pot, trunk, crown);
      }

      group.position.set(x, 0, z);
      const normalizedDeg = ((deg % 360) + 360) % 360;
      group.rotation.y = THREE.MathUtils.degToRad(normalizedDeg);
      group.traverse((c) => { c.userData.rootGroup = group; });
      return group;
    };

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      if (isDeleteModeRef.current) {
        const hits = raycaster.intersectObjects(placedObjectsRef.current, true);
        if (hits.length > 0) {
          const root = hits[0].object.userData.rootGroup as THREE.Object3D;
          if (root) {
            scene.remove(root);
            placedObjectsRef.current = placedObjectsRef.current.filter((o) => o !== root);
            setPlacedCount(placedObjectsRef.current.length);
          }
        }
        return;
      }

      const gHits = raycaster.intersectObject(ground);
      if (gHits.length > 0) {
        const pt = gHits[0].point;
        const obj = buildObject(
          selectedItemRef.current,
          Math.floor(pt.x) + 0.5,
          Math.floor(pt.z) + 0.5,
          rotationRef.current
        );
        scene.add(obj);
        placedObjectsRef.current.push(obj);
        setPlacedCount(placedObjectsRef.current.length);
      }
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointerup", onPointerUp);

    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener("resize", handleResize);

    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      pmrem.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
    };
  }, []);

  useEffect(() => {
    if (!sceneRef.current || !ambientRef.current || !sunRef.current) return;
    if (isNight) {
      sceneRef.current.background = new THREE.Color("#141210");
      ambientRef.current.intensity = 0.22;
      sunRef.current.intensity = 0.3;
    } else {
      sceneRef.current.background = new THREE.Color("#ece5d9");
      ambientRef.current.intensity = 0.55;
      sunRef.current.intensity = 1.9;
    }
  }, [isNight]);

  const handleSelectItem = (item: BuildItem) => {
    if (item.pro) {
      setProFeatureName(item.name);
      setShowProModal(true);
      return;
    }
    setIsDeleteMode(false);
    setSelectedItem(item);
  };

  const handleUndo = () => {
    const scene = sceneRef.current;
    if (!scene || placedObjectsRef.current.length === 0) return;
    const lastObj = placedObjectsRef.current.pop();
    if (lastObj) {
      scene.remove(lastObj);
    }
    setPlacedCount(placedObjectsRef.current.length);
  };

  const handleClear = () => {
    placedObjectsRef.current.forEach((o) => sceneRef.current?.remove(o));
    placedObjectsRef.current = [];
    setPlacedCount(0);
  };

  const handleExport1080p = () => {
    const renderer = rendererRef.current;
    const scene = sceneRef.current;
    const camera = cameraRef.current;
    if (!renderer || !scene || !camera) return;

    const prevSize = new THREE.Vector2();
    renderer.getSize(prevSize);
    const prevAspect = camera.aspect;

    renderer.setSize(1920, 1080, false);
    camera.aspect = 1920 / 1080;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);

    const link = document.createElement("a");
    link.download = `luxe-mitti-1080p-${Date.now()}.png`;
    link.href = renderer.domElement.toDataURL("image/png");
    link.click();

    renderer.setSize(prevSize.x, prevSize.y, false);
    camera.aspect = prevAspect;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  };

  return (
    <main className="h-[calc(100vh-72px)] flex flex-col bg-[#f4efe6] text-[#2c241d] overflow-hidden">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 border-b border-[#c6a15b]/25 bg-[#fffdf9]">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-semibold" style={{ fontFamily: "var(--font-playfair), serif" }}>
            Luxe Mitti <span className="text-[#b88d3b]">3D Studio</span>
          </h1>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#f0e6d8] text-[#7a5b24] font-medium">
            {placedCount} objects
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setRotationDeg((r) => (r + 90) % 360)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium border border-[#c6a15b]/35 bg-white hover:bg-[#f0e6d8]"
          >
            <RotateCw className="w-3.5 h-3.5" /> {rotationDeg}°
          </button>

          <button
            onClick={() => setIsDeleteMode(!isDeleteMode)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium border ${
              isDeleteMode ? "bg-[#8f2c2c] text-white border-[#8f2c2c]" : "bg-white border-[#c6a15b]/35 hover:bg-[#f0e6d8]"
            }`}
          >
            <Trash2 className="w-3.5 h-3.5" /> {isDeleteMode ? "Delete ON" : "Delete"}
          </button>

          <button
            onClick={handleUndo}
            disabled={placedCount === 0}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium border border-[#c6a15b]/35 bg-white hover:bg-[#f0e6d8] disabled:opacity-40"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Undo
          </button>

          <button
            onClick={handleClear}
            disabled={placedCount === 0}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium border border-[#c6a15b]/35 bg-white hover:bg-[#f0e6d8] disabled:opacity-40"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear
          </button>

          <button
            onClick={() => setIsNight(!isNight)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium border border-[#c6a15b]/35 bg-white hover:bg-[#f0e6d8]"
          >
            {isNight ? <Sun className="w-3.5 h-3.5 text-[#c6a15b]" /> : <Moon className="w-3.5 h-3.5" />}
            {isNight ? "Day" : "Night"}
          </button>

          <button
            onClick={handleExport1080p}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold border border-[#b88d3b] text-[#7a5b24] bg-[#f7efe0] hover:bg-[#eedfc4]"
          >
            <Download className="w-3.5 h-3.5" /> 1080p Free
          </button>

          <button
            onClick={() => {
              setProFeatureName("4K Ultra-HD Export");
              setShowProModal(true);
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#a87f31] hover:bg-[#8f6a25] text-white"
          >
            <Lock className="w-3 h-3" /> 4K (Pro)
          </button>
        </div>
      </div>

      {/* 3D Canvas */}
      <div className="relative flex-1 min-h-0">
        <div ref={mountRef} className="w-full h-full cursor-crosshair" />
        <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#fffdf9]/88 backdrop-blur-sm text-[11px] font-medium border border-[#c6a15b]/25">
          {isDeleteMode
            ? "Click any object to delete"
            : `Selected: ${selectedItem.name} • Click grid to build • Drag to rotate`}
        </div>
      </div>

      {/* Bottom Dock Menu */}
      <div className="bg-[#fffdf9] border-t border-[#c6a15b]/30 px-4 py-2 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-[#c6a15b]/15">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = activeCategory === cat.id;
            const count = CATALOG.filter((i) => i.category === cat.id).length;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  active ? "bg-[#2c241d] text-[#f5efe6]" : "bg-[#f4efe6] text-[#4a3f35] hover:bg-[#e8decb]"
                }`}
              >
                <Icon className="w-5 h-5" />
                {cat.label}
                <span className="text-[10px] opacity-70">({count})</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5 overflow-x-auto pt-2.5 pb-1.5">
          {visibleItems.map((item) => {
            const active = selectedItem.id === item.id && !isDeleteMode;
            const shapeClass =
              item.shape === "round"
                ? "rounded-full"
                : item.shape === "arch"
                ? "rounded-t-full rounded-b-md"
                : item.shape === "hex"
                ? "rotate-45 rounded-sm"
                : "rounded-lg";

            return (
              <button
                key={item.id}
                onClick={() => handleSelectItem(item)}
                title={item.name}
                className={`relative flex flex-col items-center justify-center w-16 h-16 p-2 rounded-2xl border shrink-0 transition-all ${
                  active
                    ? "border-[#b88d3b] bg-[#f4ead7] ring-2 ring-[#b88d3b] scale-105"
                    : "border-[#c6a15b]/25 bg-white hover:bg-[#f7f2ea]"
                }`}
              >
                <span
                  className={`w-10 h-10 border-2 border-black/15 shadow-inner flex items-center justify-center ${shapeClass}`}
                  style={{
                    backgroundColor: item.color,
                    opacity: item.category === "glass" ? 0.65 : 1,
                  }}
                >
                  {item.category === "lamp" && <Lamp className="w-5 h-5 text-black/60" />}
                  {item.category === "sofa" && <Armchair className="w-5 h-5 text-white/85 drop-shadow" />}
                  {item.category === "bed" && (
                    <span className="text-[11px] font-bold text-white drop-shadow">
                      {item.shape === "round" ? "◯" : item.shape === "arch" ? "⌒" : item.shape === "tall" ? "∏" : "▭"}
                    </span>
                  )}
                  {item.category === "plant" && <Trees className="w-5 h-5 text-white/90 drop-shadow" />}
                </span>

                {item.pro && (
                  <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#a87f31] flex items-center justify-center shadow">
                    <Lock className="w-2.5 h-2.5 text-white" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Pro Modal */}
      {showProModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="relative max-w-md w-full rounded-3xl bg-[#fffdf9] border border-[#c6a15b]/40 p-6 shadow-2xl">
            <button
              onClick={() => setShowProModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-[#f0e6d8]"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center mb-4">
              <div className="w-11 h-11 rounded-full bg-[#a87f31] flex items-center justify-center mx-auto mb-2.5">
                <Lock className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-2xl font-semibold" style={{ fontFamily: "var(--font-playfair), serif" }}>
                Luxe Mitti <span className="text-[#a87f31]">Pro</span>
              </h2>
              <p className="text-xs text-[#5a4d41] mt-1">
                Unlock <strong>{proFeatureName}</strong> &amp; all 250+ luxury assets
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <button
                onClick={() => setBillingCycle("monthly")}
                className={`p-3 rounded-2xl border text-left ${
                  billingCycle === "monthly" ? "border-[#a87f31] bg-[#f4ead7]" : "border-[#c6a15b]/25 bg-white"
                }`}
              >
                <p className="text-xs text-[#6e5f52]">Monthly</p>
                <p className="text-xl font-bold text-[#2c241d]">
                  ₹199<span className="text-xs font-normal">/mo</span>
                </p>
              </button>

              <button
                onClick={() => setBillingCycle("yearly")}
                className={`relative p-3 rounded-2xl border text-left ${
                  billingCycle === "yearly" ? "border-[#a87f31] bg-[#f4ead7]" : "border-[#c6a15b]/25 bg-white"
                }`}
              >
                <span className="absolute -top-2 right-2 px-2 py-0.5 rounded-full bg-[#a87f31] text-[9px] font-bold text-white">
                  SAVE 58%
                </span>
                <p className="text-xs text-[#6e5f52]">1 Year</p>
                <p className="text-xl font-bold text-[#2c241d]">
                  ₹999<span className="text-xs font-normal">/yr</span>
                </p>
              </button>
            </div>

            <ul className="space-y-1.5 text-xs text-[#4a3f35] mb-5">
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-[#a87f31]" />
                All 56 Wall Shades, 36 Floors, 30 Glass &amp; 36 Trees
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-[#a87f31]" />
                Chandeliers, Royal Sofas, Beds &amp; 4K Ultra-HD Exports
              </li>
            </ul>

            <button
              onClick={() => setShowProModal(false)}
              className="w-full py-2.5 rounded-full bg-[#a87f31] hover:bg-[#8f6a25] text-white text-sm font-semibold shadow-md transition-all"
            >
              {billingCycle === "yearly"
                ? "Unlock Pro — ₹999 / Year (Coming Soon)"
                : "Unlock Pro — ₹199 / Month (Coming Soon)"}
            </button>
          </div>
        </div>
      )}
    </main>
  );
}