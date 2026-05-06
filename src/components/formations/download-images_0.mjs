import fs from 'fs/promises'; // Utilisation de fs/promises pour les opérations asynchrones
import path from 'path';
import { fileURLToPath } from 'url';
import axios from 'axios';
// https://unsplash.com/fr/s/photos/d%C3%A9veloppeur
// cmd node download-images.mjs
// Liste des formations avec leurs Id et ImageUrl
const formations = [
  { Id: 1, ImageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&h=450&fit=crop' },
  { Id: 2, ImageUrl: 'https://images.unsplash.com/photo-1579468118864-1b9ea3c0db4a?w=800&h=450&fit=crop' },
  { Id: 3, ImageUrl: 'https://images.unsplash.com/photo-1556075798-4825dfaaf498?w=800&h=450&fit=crop' },
  { Id: 4, ImageUrl: 'https://images.unsplash.com/photo-1561736778-92e52a7769ef?w=800&h=450&fit=crop' },
  { Id: 5, ImageUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&h=450&fit=crop' },
  { Id: 6, ImageUrl: 'https://images.unsplash.com/photo-1633356122102-3fe601e05bd2?w=800&h=450&fit=crop' },
  { Id: 7, ImageUrl: 'https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=800&h=450&fit=crop' },
  { Id: 8, ImageUrl: 'https://images.unsplash.com/photo-1614741118887-7a4ee193a5fa?w=800&h=450&fit=crop' },
  { Id: 9, ImageUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&h=450&fit=crop' },
  { Id: 10, ImageUrl: 'https://images.unsplash.com/photo-1544383835-b99a580bb7a8?w=800&h=450&fit=crop' },
  { Id: 11, ImageUrl: 'https://images.unsplash.com/photo-1526379879527-8559ecfcaec0?w=800&h=450&fit=crop' },
  { Id: 12, ImageUrl: 'https://images.unsplash.com/photo-1605745341112-85968b19335b?w=800&h=450&fit=crop' },
  { Id: 13, ImageUrl: 'https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?w=800&h=450&fit=crop' },
  { Id: 14, ImageUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=800&h=450&fit=crop' },
  { Id: 15, ImageUrl: 'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=800&h=450&fit=crop' },
];

// Obtenir le chemin du dossier courant
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Dossier de destination pour les images
const outputDir = path.join(__dirname, 'src', 'assets', 'pictures');

// Créer le dossier s'il n'existe pas
try {
  await fs.mkdir(outputDir, { recursive: true });
  console.log(`Dossier créé : ${outputDir}`);
} catch (err) {
  console.error(`Erreur lors de la création du dossier : ${err.message}`);
}

// Fonction pour télécharger une image
async function downloadImage(id, url) {
  try {
    console.log(`Téléchargement de l'image pour l'ID ${id}...`);
    const response = await axios.get(url, { responseType: 'arraybuffer' });
    const imagePath = path.join(outputDir, `${id}.jpg`);
    await fs.writeFile(imagePath, Buffer.from(response.data, 'binary'));
    console.log(`Image sauvegardée : ${imagePath}`);
  } catch (err) {
    console.error(`Erreur pour l'ID ${id} :`, err.message);
  }
}

// Télécharger chaque image
async function downloadAllImages() {
  for (const formation of formations) {
    await downloadImage(formation.Id, formation.ImageUrl);
  }
  console.log('Téléchargement terminé.');
}

// Lancer le téléchargement
downloadAllImages().catch(console.error);