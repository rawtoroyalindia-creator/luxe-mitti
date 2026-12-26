"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import {
  Sun,
  Moon,
  Lock,
  Trash2,
  RotateCcw,
  RotateCw,
  Redo2,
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
  Eye,
} from "lucide-react";
import { supabase } from "../../lib/supabase";

const OWNER_EMAIL = "rawtoroyalindia@gmail.com";

type Category =
  | "glass"
  | "wall"
  | "floor"
  | "ceiling"
  | "lamp"
  | "sofa"
  | "bed"
  | "table"
  | "plant";

type GraphicsQuality = "low" | "medium" | "high";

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

type PlacedObjectData = {
  id: string;
  itemId: string;
  position: { x: number; y: number; z: number };
  rotationDeg: number;
  color: string;
};

type HistoryAction =
  | { type: "add"; obj: PlacedObjectData }
  | { type: "remove"; obj: PlacedObjectData }
  | { type: "clear"; objs: PlacedObjectData[] };

const STORAGE_KEY = "luxe_mitti_studio_scene_v2";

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

// --- FLOOR & CEILING MATERIALS ---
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

  // 30 WINDOWS & GLASS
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

  // 36 FLOORS
  ...FLOOR_MATERIALS.flatMap(([name, color, texture, roughness, metalness, pro], i) => [
    { id: `f-sq-${i}`, name: `${name} (Square)`, category: "floor" as Category, color, texture, shape: "square" as const, roughness, metalness, pro: !!pro },
    { id: `f-rd-${i}`, name: `${name} (Round)`, category: "floor" as Category, color, texture, shape: "round" as const, roughness, metalness, pro: !!pro },
    { id: `f-hx-${i}`, name: `${name} (Hex)`, category: "floor" as Category, color, texture, shape: "hex" as const, roughness, metalness, pro: i >= 3 ? true : !!pro },
  ]),

  // 18 CEILINGS / ROOFS
  ...FLOOR_MATERIALS.slice(0, 6).flatMap(([name, color], i) => [
    { id: `c-sq-${i}`, name: `Roof ${name}`, category: "ceiling" as Category, color, shape: "square" as const, roughness: 0.78, pro: i >= 3 },
    { id: `c-rd-${i}`, name: `Round Dome ${name}`, category: "ceiling" as Category, color, shape: "round" as const, roughness: 0.65, pro: true },
    { id: `c-hx-${i}`, name: `Tray Roof ${name}`, category: "ceiling" as Category, color, shape: "hex" as const, roughness: 0.7, pro: true },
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
    texture:
      String(name).includes("Wood") || String(name).includes("Walnut")
        ? ("wood" as const)
        : ("marble" as const),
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

const CATALOG_MAP = new Map<string, BuildItem>(CATALOG.map((i) => [i.id, i]));

const CATEGORIES: { id: Category; label: string; icon: typeof Layers }[] = [
  { id: "glass", label: "Glass & Windows", icon: Frame },
  { id: "wall", label: "Wall Colors", icon: Square },
  { id: "floor", label: "Floors", icon: Layers },
  { id: "ceiling", label: "Roofs & Ceilings", icon: Sparkles },
  { id: "lamp", label: "Luxury Lamps", icon: Lamp },
  { id: "sofa", label: "Sofas", icon: Armchair },
  { id: "bed", label: "Beds", icon: Armchair },
  { id: "table", label: "Tables", icon: Layers },
  { id: "plant", label: "Trees & Plants", icon: Trees },
];

// Create a seamless deep green natural grass texture with no grid lines
function makeGrassTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#1e4620";
    ctx.fillRect(0, 0, size, size);

    const shades = ["#183b1a", "#235225", "#295e2c", "#1b3f1c", "#2d6630", "#163618"];
    for (let i = 0; i < 6500; i++) {
      ctx.fillStyle = shades[i % shades.length];
      const x = Math.random() * size;
      const y = Math.random() * size;
      const w = 1 + Math.random() * 2.2;
      const h = 2 + Math.random() * 5;
      ctx.fillRect(x, y, w, h);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  return tex;
}

function makeTexture(
  type: BuildItem["texture"],
  hex: string
): THREE.CanvasTexture | null {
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
        Math.random() * size,
        size * 0.35,
        Math.random() * size,
        size * 0.65,
        Math.random() * size,
        size
      );
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(198,161,91,0.22)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, size * 0.4);
    ctx.bezierCurveTo(
      size * 0.3,
      size * 0.2,
      size * 0.7,
      size * 0.8,
      size,
      size * 0.5
    );
    ctx.stroke();
  } else if (type === "wood") {
    ctx.fillStyle = "rgba(0,0,0,0.08)";
    for (let y = 0; y < size; y += 6) ctx.fillRect(0, y, size, 1.5);
    ctx.strokeStyle = "rgba(255,255,255,0.07)";
    for (let y = 0; y < size; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y);
      ctx.stroke();
    }
  } else if (type === "stone") {
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle =
        i % 2 === 0 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)";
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

function disposeObject3D(obj: THREE.Object3D) {
  obj.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.geometry?.dispose();
      const mats = Array.isArray(child.material)
        ? child.material
        : [child.material];
      mats.forEach((m) => {
        if (m && "map" in m && m.map) (m.map as THREE.Texture).dispose();
        m?.dispose();
      });
    }
  });
}

// Build an independent 3D object whose local bottom always rests at y = 0
function createBuildObject(
  item: BuildItem,
  colorOverride?: string,
  isGhost = false
): THREE.Group {
  const group = new THREE.Group();
  const baseColor = colorOverride || item.color;
  const goldMat = new THREE.MeshStandardMaterial({
    color: "#c6a15b",
    roughness: 0.22,
    metalness: 0.9,
    transparent: isGhost,
    opacity: isGhost ? 0.45 : 1,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: "#201e1c",
    roughness: 0.35,
    metalness: 0.78,
    transparent: isGhost,
    opacity: isGhost ? 0.45 : 1,
  });
  const tex = isGhost ? null : makeTexture(item.texture, baseColor);
  const mainMat = new THREE.MeshStandardMaterial({
    color: tex ? "#ffffff" : baseColor,
    map: tex ?? undefined,
    roughness: item.roughness ?? 0.6,
    metalness: item.metalness ?? 0.05,
    transparent: isGhost,
    opacity: isGhost ? 0.5 : 1,
  });

  if (item.category === "floor") {
    let geo: THREE.BufferGeometry = new THREE.BoxGeometry(1.0, 0.08, 1.0);
    if (item.shape === "round")
      geo = new THREE.CylinderGeometry(0.5, 0.5, 0.08, 36);
    if (item.shape === "hex")
      geo = new THREE.CylinderGeometry(0.54, 0.54, 0.08, 6);
    const mesh = new THREE.Mesh(geo, mainMat);
    mesh.position.y = 0.04;
    mesh.receiveShadow = !isGhost;
    group.add(mesh);
  } else if (item.category === "ceiling") {
    let geo: THREE.BufferGeometry = new THREE.BoxGeometry(1.0, 0.14, 1.0);
    if (item.shape === "round")
      geo = new THREE.CylinderGeometry(0.52, 0.52, 0.14, 36);
    if (item.shape === "hex")
      geo = new THREE.CylinderGeometry(0.56, 0.56, 0.14, 6);
    const slab = new THREE.Mesh(geo, mainMat);
    slab.position.y = 0.07;
    slab.castShadow = !isGhost;
    slab.receiveShadow = !isGhost;
    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 0.02, 1.0),
      goldMat
    );
    trim.position.y = 0.14;
    group.add(slab, trim);
  } else if (item.category === "wall") {
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 2.0, 0.14),
      mainMat
    );
    panel.position.y = 1.0;
    panel.castShadow = !isGhost;
    panel.receiveShadow = !isGhost;
    const baseboard = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 0.06, 0.15),
      goldMat
    );
    baseboard.position.y = 0.03;
    const crown = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 0.05, 0.15),
      goldMat
    );
    crown.position.y = 1.975;
    group.add(panel, baseboard, crown);
  } else if (item.category === "glass") {
    const frameMat = item.name.includes("Gold") ? goldMat : darkMat;
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: baseColor,
      transparent: true,
      opacity: isGhost ? 0.35 : item.name.includes("Frosted") ? 0.68 : 0.32,
      roughness: item.roughness ?? 0.05,
      metalness: item.metalness ?? 0.15,
      clearcoat: 1,
      reflectivity: 0.95,
    });
    if (item.shape === "round") {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.42, 0.04, 16, 36),
        frameMat
      );
      ring.position.y = 1.0;
      const pane = new THREE.Mesh(
        new THREE.CylinderGeometry(0.41, 0.41, 0.04, 36),
        glassMat
      );
      pane.rotation.x = Math.PI / 2;
      pane.position.y = 1.0;
      group.add(ring, pane);
    } else {
      const h = item.shape === "tall" ? 2.0 : 1.9;
      const pane = new THREE.Mesh(
        new THREE.BoxGeometry(0.92, h - 0.1, 0.04),
        glassMat
      );
      pane.position.y = h / 2;
      const top = new THREE.Mesh(
        new THREE.BoxGeometry(1.0, 0.06, 0.1),
        frameMat
      );
      top.position.y = h - 0.03;
      const bot = top.clone();
      bot.position.y = 0.03;
      const left = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, h, 0.1),
        frameMat
      );
      left.position.set(-0.47, h / 2, 0);
      const right = left.clone();
      right.position.x = 0.47;
      group.add(pane, top, bot, left, right);
    }
  } else if (item.category === "lamp") {
    const bulb = new THREE.MeshStandardMaterial({
      color: "#fff4d6",
      emissive: "#ffd27d",
      emissiveIntensity: isGhost ? 0.5 : 1.8,
      transparent: isGhost,
      opacity: isGhost ? 0.5 : 1,
    });
    if (
      item.name.includes("Chandelier") ||
      item.name.includes("Pendant") ||
      item.name.includes("Ring") ||
      item.name.includes("Halo")
    ) {
      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.22, 0.05, 24),
        goldMat
      );
      base.position.y = 0.025;
      const rod = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.02, 0.7, 12),
        goldMat
      );
      rod.position.y = 0.37;
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.03, 14, 36),
        goldMat
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.72;
      group.add(base, rod, ring);
      if (!isGhost) {
        const light = new THREE.PointLight("#ffd691", 1.6, 6, 1.6);
        light.position.y = 0.65;
        group.add(light);
      }
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.055), bulb);
        c.position.set(Math.cos(a) * 0.32, 0.68, Math.sin(a) * 0.32);
        group.add(c);
      }
    } else {
      const h = item.shape === "tall" ? 1.45 : 0.55;
      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.2, 0.07, 24),
        goldMat
      );
      base.position.y = 0.035;
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.025, h, 16),
        goldMat
      );
      pole.position.y = h / 2 + 0.05;
      const shade = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.22, 0.24, 24),
        bulb
      );
      shade.position.y = h + 0.1;
      group.add(base, pole, shade);
      if (!isGhost) {
        const light = new THREE.PointLight("#ffd691", 1.2, 5, 1.8);
        light.position.y = h + 0.12;
        group.add(light);
      }
    }
  } else if (item.category === "sofa") {
    const seat = new THREE.Mesh(
      new THREE.BoxGeometry(0.94, 0.34, 0.72),
      mainMat
    );
    seat.position.y = 0.24;
    seat.castShadow = !isGhost;
    const back = new THREE.Mesh(
      new THREE.BoxGeometry(0.94, 0.5, 0.18),
      mainMat
    );
    back.position.set(0, 0.56, -0.27);
    back.castShadow = !isGhost;
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.07, 0.68),
      goldMat
    );
    base.position.y = 0.035;
    const cushion = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.24, 0.09),
      new THREE.MeshStandardMaterial({ color: "#f5efe6", roughness: 0.9 })
    );
    cushion.position.set(-0.22, 0.5, -0.14);
    cushion.rotation.x = -0.2;
    group.add(seat, back, base, cushion);
  } else if (item.category === "bed") {
    const whiteSheet = new THREE.MeshStandardMaterial({
      color: "#f5f1ea",
      roughness: 0.88,
      transparent: isGhost,
      opacity: isGhost ? 0.5 : 1,
    });
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 0.16, 1.18),
      mainMat
    );
    base.position.y = 0.08;
    const mattress = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.24, 1.08),
      whiteSheet
    );
    mattress.position.y = 0.26;
    mattress.castShadow = !isGhost;
    const head = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 0.6, 0.1),
      mainMat
    );
    head.position.set(0, 0.42, -0.54);
    const pillowL = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.1, 0.2),
      mainMat
    );
    pillowL.position.set(-0.22, 0.42, -0.34);
    const pillowR = pillowL.clone();
    pillowR.position.x = 0.22;
    group.add(base, mattress, head, pillowL, pillowR);
  } else if (item.category === "table") {
    if (item.name.includes("Ottoman") || item.name.includes("Pouf")) {
      const pouf = new THREE.Mesh(
        new THREE.CylinderGeometry(0.34, 0.36, 0.34, 28),
        mainMat
      );
      pouf.position.y = 0.17;
      pouf.castShadow = !isGhost;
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
      top.castShadow = !isGhost;
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.26, 0.35, 24),
        goldMat
      );
      leg.position.y = 0.175;
      leg.castShadow = !isGhost;
      group.add(top, leg);
    }
  } else if (item.category === "plant") {
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.15, 0.28, 20),
      new THREE.MeshStandardMaterial({
        color: "#dfd5c7",
        roughness: 0.6,
        transparent: isGhost,
        opacity: isGhost ? 0.5 : 1,
      })
    );
    pot.position.y = 0.14;
    pot.castShadow = !isGhost;
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(
        0.03,
        0.045,
        item.shape === "tall" ? 0.78 : 0.35,
        10
      ),
      new THREE.MeshStandardMaterial({ color: "#6b4c35", roughness: 0.9 })
    );
    trunk.position.y = item.shape === "tall" ? 0.62 : 0.38;
    const leafMat = new THREE.MeshStandardMaterial({
      color: baseColor,
      roughness: 0.75,
      transparent: isGhost,
      opacity: isGhost ? 0.5 : 1,
    });
    const crown = new THREE.Mesh(
      new THREE.DodecahedronGeometry(item.shape === "tall" ? 0.36 : 0.28, 1),
      leafMat
    );
    crown.position.y = item.shape === "tall" ? 1.05 : 0.56;
    crown.castShadow = !isGhost;
    group.add(pot, trunk, crown);
  }

  group.traverse((c) => {
    c.userData.rootGroup = group;
  });
  return group;
}

export default function StudioPage() {
  const mountRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const ambientRef = useRef<THREE.AmbientLight | null>(null);
  const sunRef = useRef<THREE.DirectionalLight | null>(null);
  const groundRef = useRef<THREE.Mesh | null>(null);
  const ghostRef = useRef<THREE.Group | null>(null);

  const meshMapRef = useRef(new Map<string, THREE.Group>());
  const dataRef = useRef<PlacedObjectData[]>([]);
  const historyRef = useRef<HistoryAction[]>([]);
  const redoRef = useRef<HistoryAction[]>([]);

  const [isOwner, setIsOwner] = useState(false);
  const [activeCategory, setActiveCategory] = useState<Category>("wall");
  const [selectedItem, setSelectedItem] = useState<BuildItem>(CATALOG[0]);
  const [rotationDeg, setRotationDeg] = useState(0);
  const [isNight, setIsNight] = useState(false);
  const [isDeleteMode, setIsDeleteMode] = useState(false);
  const [quality, setQuality] = useState<GraphicsQuality>("medium");
  const [placedCount, setPlacedCount] = useState(0);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [showProModal, setShowProModal] = useState(false);
  const [proFeatureName, setProFeatureName] = useState("");
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">(
    "yearly"
  );

  const selectedItemRef = useRef(selectedItem);
  const rotationRef = useRef(rotationDeg);
  const isDeleteModeRef = useRef(isDeleteMode);
  useEffect(() => {
    selectedItemRef.current = selectedItem;
  }, [selectedItem]);
  useEffect(() => {
    rotationRef.current = rotationDeg;
  }, [rotationDeg]);
  useEffect(() => {
    isDeleteModeRef.current = isDeleteMode;
  }, [isDeleteMode]);

  // Verify whether the signed-in user is the owner
  useEffect(() => {
    let isMounted = true;

    supabase.auth.getUser().then(({ data }) => {
      if (isMounted) {
        setIsOwner(data.user?.email?.toLowerCase() === OWNER_EMAIL);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (isMounted) {
          setIsOwner(session?.user?.email?.toLowerCase() === OWNER_EMAIL);
        }
      }
    );

    return () => {
      isMounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const visibleItems = useMemo(
    () => CATALOG.filter((i) => i.category === activeCategory),
    [activeCategory]
  );

  const persistScene = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataRef.current));
    } catch {
      // Ignore storage quota errors
    }
    setPlacedCount(dataRef.current.length);
    setCanUndo(historyRef.current.length > 0);
    setCanRedo(redoRef.current.length > 0);
  }, []);

  const mountObject = useCallback((data: PlacedObjectData) => {
    const scene = sceneRef.current;
    const item = CATALOG_MAP.get(data.itemId);
    if (!scene || !item) return;

    const group = createBuildObject(item, data.color, false);
    group.position.set(data.position.x, data.position.y, data.position.z);
    group.rotation.y = THREE.MathUtils.degToRad(
      ((data.rotationDeg % 360) + 360) % 360
    );
    group.userData.objectId = data.id;
    group.userData.itemId = data.itemId;
    group.traverse((c) => {
      c.userData.objectId = data.id;
    });

    scene.add(group);
    meshMapRef.current.set(data.id, group);
  }, []);

  const unmountObject = useCallback((id: string) => {
    const scene = sceneRef.current;
    const group = meshMapRef.current.get(id);
    if (scene && group) {
      scene.remove(group);
      disposeObject3D(group);
      meshMapRef.current.delete(id);
    }
  }, []);

  // Update Ghost Preview whenever selectedItem or rotation changes
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (ghostRef.current) {
      scene.remove(ghostRef.current);
      disposeObject3D(ghostRef.current);
      ghostRef.current = null;
    }
    if (isDeleteMode) return;
    const ghost = createBuildObject(selectedItem, selectedItem.color, true);
    ghost.visible = false;
    ghost.rotation.y = THREE.MathUtils.degToRad(
      ((rotationDeg % 360) + 360) % 360
    );
    scene.add(ghost);
    ghostRef.current = ghost;
  }, [selectedItem, rotationDeg, isDeleteMode]);

  // Main Three.js Scene Init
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
      500
    );
    camera.position.set(8.5, 6.8, 9.5);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      preserveDrawingBuffer: true,
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = quality !== "low";
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setPixelRatio(
      quality === "low" ? 1 : Math.min(window.devicePixelRatio, quality === "high" ? 2 : 1.5)
    );
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    // Lock camera at ground level (90 degrees) so it cannot orbit underneath
    controls.maxPolarAngle = Math.PI / 2 - 0.02;
    // Zoom directly toward the mouse cursor position
    controls.zoomToCursor = true;
    controls.minDistance = 2;
    controls.maxDistance = 120;
    controls.update();
    controlsRef.current = controls;

    const ambient = new THREE.AmbientLight("#fff8ec", 0.55);
    scene.add(ambient);
    ambientRef.current = ambient;

    const sun = new THREE.DirectionalLight("#fff1d4", 1.9);
    sun.position.set(10, 16, 8);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -24;
    sun.shadow.camera.right = 24;
    sun.shadow.camera.top = 24;
    sun.shadow.camera.bottom = -24;
    sun.shadow.bias = -0.0004;
    scene.add(sun);
    sunRef.current = sun;

    // Seamless deep green grass ground (no visible grid lines)
    const grassTex = makeGrassTexture();
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 24),
      new THREE.MeshStandardMaterial({
        map: grassTex,
        roughness: 0.96,
        metalness: 0.0,
      })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);
    groundRef.current = ground;

    const initialGhost = createBuildObject(
      selectedItemRef.current,
      selectedItemRef.current.color,
      true
    );
    initialGhost.visible = false;
    initialGhost.rotation.y = THREE.MathUtils.degToRad(rotationRef.current);
    scene.add(initialGhost);
    ghostRef.current = initialGhost;

    // Load saved scene from localStorage
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as PlacedObjectData[];
        if (Array.isArray(parsed)) {
          const valid = parsed.filter(
            (d) =>
              d &&
              typeof d.id === "string" &&
              typeof d.itemId === "string" &&
              CATALOG_MAP.has(d.itemId) &&
              d.position &&
              Number.isFinite(d.position.x) &&
              Number.isFinite(d.position.y) &&
              Number.isFinite(d.position.z) &&
              Number.isFinite(d.rotationDeg) &&
              typeof d.color === "string"
          );
          dataRef.current = valid;
          valid.forEach((d) => mountObject(d));
          setPlacedCount(valid.length);
        }
      }
    } catch {
      // Ignore corrupt storage
    }

    // Placement raycasting includes walls, glass/windows, floors, and ceilings
    // so windows can be stacked cleanly on top of windows and walls.
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const snapToCellCenter = (value: number) => Math.floor(value) + 0.5;

    // Walls & Glass snap to grid lines (edges) for clean L-corners instead of "+"
    const snapPosition = (x: number, z: number) => {
      const item = selectedItemRef.current;
      const isEdgeItem = item.category === "wall" || item.category === "glass";
      if (!isEdgeItem) {
        return { x: snapToCellCenter(x), z: snapToCellCenter(z) };
      }
      const rot = ((rotationRef.current % 180) + 180) % 180;
      const isRotated90 = Math.abs(rot - 90) < 30;
      if (isRotated90) {
        return { x: Math.round(x), z: snapToCellCenter(z) };
      }
      return { x: snapToCellCenter(x), z: Math.round(z) };
    };

    const getPlacementTarget = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;

      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      const structuralRoots = dataRef.current
        .filter((data) => {
          const category = CATALOG_MAP.get(data.itemId)?.category;
          return (
            category === "wall" ||
            category === "glass" ||
            category === "floor" ||
            category === "ceiling"
          );
        })
        .map((data) => meshMapRef.current.get(data.id))
        .filter((obj): obj is THREE.Group => Boolean(obj));

      const hits = raycaster.intersectObjects([ground, ...structuralRoots], true);
      if (hits.length === 0) return null;

      for (const hit of hits) {
        if (hit.object === ground) {
          const snapped = snapPosition(hit.point.x, hit.point.z);
          return { x: snapped.x, y: 0, z: snapped.z };
        }

        const root = hit.object.userData.rootGroup as THREE.Group | undefined;
        if (!root) continue;

        if (!hit.face) continue;
        const worldNormal = hit.face.normal
          .clone()
          .transformDirection(hit.object.matrixWorld);
        if (worldNormal.y < 0.55) continue;

        const itemId = root.userData.itemId as string | undefined;
        const supportItem = itemId ? CATALOG_MAP.get(itemId) : undefined;
        if (!supportItem) continue;

        const bounds = new THREE.Box3().setFromObject(root);
        const topY = Number(bounds.max.y.toFixed(4));

        // Stack walls & windows cleanly directly on top of the same footprint
        if (supportItem.category === "wall" || supportItem.category === "glass") {
          return {
            x: root.position.x,
            y: topY,
            z: root.position.z,
          };
        }

        const snapped = snapPosition(hit.point.x, hit.point.z);
        return {
          x: snapped.x,
          y: topY,
          z: snapped.z,
        };
      }

      return null;
    };

    let downX = 0;
    let downY = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (isDeleteModeRef.current || !ghostRef.current) return;
      const target = getPlacementTarget(e.clientX, e.clientY);
      if (target) {
        ghostRef.current.visible = true;
        ghostRef.current.position.set(target.x, target.y, target.z);
      } else {
        ghostRef.current.visible = false;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;

      if (isDeleteModeRef.current) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);

        const hits = raycaster.intersectObjects(
          Array.from(meshMapRef.current.values()),
          true
        );
        if (hits.length > 0) {
          const hitId = hits[0].object.userData.objectId as string | undefined;
          if (hitId) {
            const existing = dataRef.current.find((d) => d.id === hitId);
            if (existing) {
              unmountObject(hitId);
              dataRef.current = dataRef.current.filter((d) => d.id !== hitId);
              historyRef.current.push({ type: "remove", obj: existing });
              redoRef.current = [];
              persistScene();
            }
          }
        }
        return;
      }

      const target = getPlacementTarget(e.clientX, e.clientY);
      if (!target) return;

      const item = selectedItemRef.current;
      const newObj: PlacedObjectData = {
        id: `obj-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        itemId: item.id,
        position: target,
        rotationDeg: rotationRef.current,
        color: item.color,
      };

      mountObject(newObj);
      dataRef.current.push(newObj);
      historyRef.current.push({ type: "add", obj: newObj });
      redoRef.current = [];
      persistScene();
    };

    renderer.domElement.addEventListener("pointermove", onPointerMove);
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
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      controls.dispose();
      if (ghostRef.current) {
        scene.remove(ghostRef.current);
        disposeObject3D(ghostRef.current);
        ghostRef.current = null;
      }
      for (const group of meshMapRef.current.values()) {
        scene.remove(group);
        disposeObject3D(group);
      }
      meshMapRef.current.clear();
      ground.geometry.dispose();
      const groundMaterial = ground.material;
      if (Array.isArray(groundMaterial)) {
        groundMaterial.forEach((m) => m.dispose());
      } else {
        groundMaterial.dispose();
      }
      grassTex.dispose();
      if (scene.environment) scene.environment.dispose();
      pmrem.dispose();
      renderer.dispose();
      rendererRef.current = null;
      sceneRef.current = null;
      cameraRef.current = null;
      controlsRef.current = null;
      ambientRef.current = null;
      sunRef.current = null;
      groundRef.current = null;
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [mountObject, unmountObject, persistScene]);

  // Apply Night/Day lighting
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

  // Apply Graphics Quality
  useEffect(() => {
    const renderer = rendererRef.current;
    const sun = sunRef.current;
    if (!renderer || !sun) return;
    if (quality === "low") {
      renderer.setPixelRatio(1);
      renderer.shadowMap.enabled = false;
    } else if (quality === "medium") {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.shadowMap.enabled = true;
      sun.shadow.mapSize.set(1024, 1024);
    } else {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = true;
      sun.shadow.mapSize.set(2048, 2048);
    }
    sun.shadow.map?.dispose();
    sun.shadow.map = null;
  }, [quality]);

  const handleSelectItem = (item: BuildItem) => {
    if (item.pro && !isOwner) {
      setProFeatureName(item.name);
      setShowProModal(true);
      return;
    }
    setIsDeleteMode(false);
    setSelectedItem(item);
  };

  const handleUndo = () => {
    const action = historyRef.current.pop();
    if (!action) return;
    if (action.type === "add") {
      unmountObject(action.obj.id);
      dataRef.current = dataRef.current.filter((d) => d.id !== action.obj.id);
    } else if (action.type === "remove") {
      mountObject(action.obj);
      dataRef.current.push(action.obj);
    } else if (action.type === "clear") {
      action.objs.forEach((o) => {
        mountObject(o);
        dataRef.current.push(o);
      });
    }
    redoRef.current.push(action);
    persistScene();
  };

  const handleRedo = () => {
    const action = redoRef.current.pop();
    if (!action) return;
    if (action.type === "add") {
      mountObject(action.obj);
      dataRef.current.push(action.obj);
    } else if (action.type === "remove") {
      unmountObject(action.obj.id);
      dataRef.current = dataRef.current.filter((d) => d.id !== action.obj.id);
    } else if (action.type === "clear") {
      action.objs.forEach((o) => unmountObject(o.id));
      dataRef.current = [];
    }
    historyRef.current.push(action);
    persistScene();
  };

  const handleClear = () => {
    if (dataRef.current.length === 0) return;
    if (!confirm("Clear the entire 3D scene? (You can still press Undo to restore it.)")) {
      return;
    }
    const backup = [...dataRef.current];
    backup.forEach((o) => unmountObject(o.id));
    dataRef.current = [];
    historyRef.current.push({ type: "clear", objs: backup });
    redoRef.current = [];
    persistScene();
  };

  const handleTopView = () => {
    if (!cameraRef.current || !controlsRef.current) return;
    cameraRef.current.position.set(0, 18, 0.01);
    controlsRef.current.target.set(0, 0, 0);
    controlsRef.current.update();
  };

  const exportScene = (width: number, height: number, label: string) => {
    const renderer = rendererRef.current;
    const scene = sceneRef.current;
    const camera = cameraRef.current;
    if (!renderer || !scene || !camera) return;

    const ghostWasVisible = ghostRef.current?.visible ?? false;
    if (ghostRef.current) ghostRef.current.visible = false;

    const prevSize = new THREE.Vector2();
    renderer.getSize(prevSize);
    const prevAspect = camera.aspect;

    try {
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);

      const link = document.createElement("a");
      link.download = `luxe-mitti-${label}-${Date.now()}.png`;
      link.href = renderer.domElement.toDataURL("image/png");
      link.click();
    } finally {
      renderer.setSize(prevSize.x, prevSize.y, false);
      camera.aspect = prevAspect;
      camera.updateProjectionMatrix();
      if (ghostRef.current) ghostRef.current.visible = ghostWasVisible;
      renderer.render(scene, camera);
    }
  };

  const handleExport1080p = () => exportScene(1920, 1080, "1080p");

  const handleExport4K = () => {
    if (!isOwner) {
      setProFeatureName("4K Ultra-HD Export");
      setShowProModal(true);
      return;
    }
    exportScene(3840, 2160, "4k");
  };

  return (
    <main className="h-[calc(100vh-72px)] flex flex-col bg-[#f4efe6] text-[#2c241d] overflow-hidden">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 border-b border-[#c6a15b]/25 bg-[#fffdf9]">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="text-lg font-semibold hover:opacity-80 transition-opacity"
            style={{ fontFamily: "var(--font-playfair), serif" }}
            title="Back to Home"
          >
            Luxe Mitti <span className="text-[#b88d3b]">3D Studio</span>
          </Link>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#f0e6d8] text-[#7a5b24] font-medium">
            {placedCount} objects
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setRotationDeg((r) => (r + 60) % 360)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium border border-[#c6a15b]/35 bg-white hover:bg-[#f0e6d8]"
            title="Rotate +60°"
          >
            <RotateCw className="w-3.5 h-3.5" /> +60°
          </button>

          <button
            onClick={() => setRotationDeg((r) => (r + 90) % 360)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium border border-[#c6a15b]/35 bg-white hover:bg-[#f0e6d8]"
            title="Rotate +90°"
          >
            <RotateCw className="w-3.5 h-3.5" /> {rotationDeg}°
          </button>

          <button
            onClick={handleTopView}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium border border-[#c6a15b]/35 bg-white hover:bg-[#f0e6d8]"
          >
            <Eye className="w-3.5 h-3.5" /> Top View
          </button>

          <button
            onClick={() => setIsDeleteMode(!isDeleteMode)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium border ${
              isDeleteMode
                ? "bg-[#8f2c2c] text-white border-[#8f2c2c]"
                : "bg-white border-[#c6a15b]/35 hover:bg-[#f0e6d8]"
            }`}
          >
            <Trash2 className="w-3.5 h-3.5" />{" "}
            {isDeleteMode ? "Delete ON" : "Delete"}
          </button>

          <button
            onClick={handleUndo}
            disabled={!canUndo}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium border border-[#c6a15b]/35 bg-white hover:bg-[#f0e6d8] disabled:opacity-40"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Undo
          </button>

          <button
            onClick={handleRedo}
            disabled={!canRedo}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium border border-[#c6a15b]/35 bg-white hover:bg-[#f0e6d8] disabled:opacity-40"
          >
            <Redo2 className="w-3.5 h-3.5" /> Redo
          </button>

          <button
            onClick={handleClear}
            disabled={placedCount === 0}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium border border-[#c6a15b]/35 bg-white hover:bg-[#f0e6d8] disabled:opacity-40"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear
          </button>

          <select
            value={quality}
            onChange={(e) => setQuality(e.target.value as GraphicsQuality)}
            className="px-2.5 py-1.5 rounded-full text-xs font-medium border border-[#c6a15b]/35 bg-white"
            aria-label="Graphics Quality"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>

          <button
            onClick={() => setIsNight(!isNight)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium border border-[#c6a15b]/35 bg-white hover:bg-[#f0e6d8]"
          >
            {isNight ? (
              <Sun className="w-3.5 h-3.5 text-[#c6a15b]" />
            ) : (
              <Moon className="w-3.5 h-3.5" />
            )}
            {isNight ? "Day" : "Night"}
          </button>

          <button
            onClick={handleExport1080p}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold border border-[#b88d3b] text-[#7a5b24] bg-[#f7efe0] hover:bg-[#eedfc4]"
          >
            <Download className="w-3.5 h-3.5" /> 1080p Free
          </button>

          <button
            onClick={handleExport4K}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#a87f31] hover:bg-[#8f6a25] text-white"
          >
            {isOwner ? (
              <Download className="w-3 h-3" />
            ) : (
              <Lock className="w-3 h-3" />
            )}
            {isOwner ? "4K Export" : "4K (Pro)"}
          </button>
        </div>
      </div>

      {/* 3D Canvas */}
      <div className="relative flex-1 min-h-0">
        <div ref={mountRef} className="w-full h-full cursor-crosshair" />
        <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#fffdf9]/90 backdrop-blur-sm text-[11px] font-medium border border-[#c6a15b]/25">
          {isDeleteMode
            ? "Click any object to delete"
            : `Selected: ${selectedItem.name} • Click ground, floor or roof; stack walls & windows • Auto-saved`}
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
                  active
                    ? "bg-[#2c241d] text-[#f5efe6]"
                    : "bg-[#f4efe6] text-[#4a3f35] hover:bg-[#e8decb]"
                }`}
              >
                <Icon className="w-4 h-4" />
                {cat.label}
                <span className="text-[10px] opacity-70">({count})</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5 overflow-x-auto pt-2.5 pb-1.5">
          {visibleItems.map((item) => {
            const active = selectedItem.id === item.id && !isDeleteMode;
            const locked = !!item.pro && !isOwner;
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
                  {item.category === "lamp" && (
                    <Lamp className="w-5 h-5 text-black/60" />
                  )}
                  {item.category === "sofa" && (
                    <Armchair className="w-5 h-5 text-white/85 drop-shadow" />
                  )}
                  {item.category === "bed" && (
                    <span className="text-[11px] font-bold text-white drop-shadow">
                      {item.shape === "round"
                        ? "◯"
                        : item.shape === "arch"
                        ? "⌒"
                        : item.shape === "tall"
                        ? "∏"
                        : "▭"}
                    </span>
                  )}
                  {item.category === "plant" && (
                    <Trees className="w-5 h-5 text-white/90 drop-shadow" />
                  )}
                </span>

                {locked && (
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
      {showProModal && !isOwner && (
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
              <h2
                className="text-2xl font-semibold"
                style={{ fontFamily: "var(--font-playfair), serif" }}
              >
                Luxe Mitti <span className="text-[#a87f31]">Pro</span>
              </h2>
              <p className="text-xs text-[#5a4d41] mt-1">
                Unlock <strong>{proFeatureName}</strong> &amp; all 250+ luxury
                assets
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <button
                onClick={() => setBillingCycle("monthly")}
                className={`p-3 rounded-2xl border text-left ${
                  billingCycle === "monthly"
                    ? "border-[#a87f31] bg-[#f4ead7]"
                    : "border-[#c6a15b]/25 bg-white"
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
                  billingCycle === "yearly"
                    ? "border-[#a87f31] bg-[#f4ead7]"
                    : "border-[#c6a15b]/25 bg-white"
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