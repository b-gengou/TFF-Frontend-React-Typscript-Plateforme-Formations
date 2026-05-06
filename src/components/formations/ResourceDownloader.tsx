/**
 * ResourceDownloader.tsx
 *
 * Composant pour télécharger les ressources pédagogiques (PDFs et vidéos)
 * pour chaque module de formation.
 *
 * Fonctionnalités :
 * - Téléchargement des PDFs à partir d'URLs
 * - Enregistrement des URLs des vidéos dans des fichiers texte
 * - Gestion des erreurs de téléchargement
 * - Interface utilisateur pour suivre la progression
 */

import React, { useState, useEffect } from 'react';
import axios, { AxiosError } from 'axios';
import { saveAs } from 'file-saver';

// Interface pour définir la structure d'une ressource
interface Resource {
  id: number;
  formationId: number;
  titre: string;
  pdfUrl?: string;
  videoUrl?: string;
}

// Interface pour suivre l'état de téléchargement de chaque ressource
interface DownloadStatus {
  [key: number]: {
    pdf: 'idle' | 'downloading' | 'completed' | 'error';
    video: 'idle' | 'completed' | 'error';
  };
}

const ResourceDownloader: React.FC = () => {
  // États du composant
  const [isDownloadingAll, setIsDownloadingAll] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState<DownloadStatus>({});
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [downloadProgress, setDownloadProgress] = useState<number>(0);
  const [totalResources, setTotalResources] = useState<number>(0);

  // Liste des ressources en français à télécharger
  const resources: Resource[] = [
    {
      id: 1,
      formationId: 1,
      titre: 'Introduction_au_web_et_à_HTML',
      pdfUrl: 'https://developer.mozilla.org/fr/docs/Web/Guide/HTML/Introduction',
      videoUrl: 'https://www.youtube.com/watch?v=HcQnQbDwZ1c'
    },
    {
      id: 2,
      formationId: 1,
      titre: 'Textes_listes_et_liens',
      pdfUrl: 'https://developer.mozilla.org/fr/docs/Web/HTML/Element/a',
      videoUrl: 'https://www.youtube.com/watch?v=HcQnQbDwZ1c'
    },
    // Ajoutez ici toutes les autres ressources
    {
      id: 78,
      formationId: 15,
      titre: 'Projet_Prédiction_de_survie_Titanic',
      pdfUrl: 'https://www.kaggle.com/c/titanic',
      videoUrl: 'https://www.youtube.com/watch?v=I3FBJA4YM2w'
    }
  ];

  // Initialisation du statut de téléchargement
  useEffect(() => {
    const initialStatus: DownloadStatus = {};
    resources.forEach(resource => {
      initialStatus[resource.id] = {
        pdf: resource.pdfUrl ? 'idle' : 'completed',
        video: resource.videoUrl ? 'idle' : 'completed'
      };
    });
    setDownloadStatus(initialStatus);
    setTotalResources(resources.length);
  }, []);

  /**
   * Télécharge un fichier PDF à partir d'une URL
   * @param url - URL du PDF à télécharger
   * @param filename - Nom du fichier de sortie
   * @param resourceId - ID de la ressource pour mettre à jour le statut
   */
  const downloadPdf = async (url: string, filename: string, resourceId: number) => {
    try {
      // Mise à jour du statut de téléchargement
      setDownloadStatus(prev => ({
        ...prev,
        [resourceId]: { ...prev[resourceId], pdf: 'downloading' }
      }));

      // Téléchargement du PDF
      const response = await axios.get(url, {
        responseType: 'blob',
        timeout: 10000, // Timeout de 10 secondes
      });

      // Sauvegarde du fichier
      saveAs(response.data, filename);

      // Mise à jour du statut et de la progression
      setDownloadStatus(prev => ({
        ...prev,
        [resourceId]: { ...prev[resourceId], pdf: 'completed' }
      }));

      return true;
    } catch (error) {
      const axiosError = error as AxiosError;
      console.error(`Erreur lors du téléchargement du PDF: ${axiosError.message}`);

      // Mise à jour du statut en cas d'erreur
      setDownloadStatus(prev => ({
        ...prev,
        [resourceId]: { ...prev[resourceId], pdf: 'error' }
      }));

      return false;
    }
  };

  /**
   * Enregistre une URL de vidéo dans un fichier texte
   * @param url - URL de la vidéo
   * @param filename - Nom du fichier de sortie
   * @param resourceId - ID de la ressource pour mettre à jour le statut
   */
  const saveVideoUrl = (url: string, filename: string, resourceId: number) => {
    try {
      const videoInfo = `ID: ${resourceId}, URL: ${url}\n`;
      const blob = new Blob([videoInfo], { type: 'text/plain' });
      saveAs(blob, filename);

      // Mise à jour du statut
      setDownloadStatus(prev => ({
        ...prev,
        [resourceId]: { ...prev[resourceId], video: 'completed' }
      }));

      return true;
    } catch (error) {
      console.error(`Erreur lors de l'enregistrement de l'URL vidéo: ${error}`);

      // Mise à jour du statut en cas d'erreur
      setDownloadStatus(prev => ({
        ...prev,
        [resourceId]: { ...prev[resourceId], video: 'error' }
      }));

      return false;
    }
  };

  /**
   * Télécharge toutes les ressources
   */
  const downloadAllResources = async () => {
    setIsDownloadingAll(true);
    setGlobalError(null);
    setDownloadProgress(0);

    let completedCount = 0;

    try {
      // Téléchargement séquentiel des ressources
      for (const resource of resources) {
        const { id, titre, pdfUrl, videoUrl } = resource;

        // Téléchargement du PDF si disponible
        if (pdfUrl) {
          const pdfSuccess = await downloadPdf(
            pdfUrl,
            `${id}_${titre}.pdf`,
            id
          );

          if (pdfSuccess) completedCount++;
        } else {
          completedCount++;
        }

        // Enregistrement de l'URL de la vidéo si disponible
        if (videoUrl) {
          const videoSuccess = saveVideoUrl(
            videoUrl,
            `${id}_${titre}_video_url.txt`,
            id
          );

          if (videoSuccess) completedCount++;
        } else {
          completedCount++;
        }

        // Mise à jour de la progression
        setDownloadProgress(Math.round((completedCount / (totalResources * 2)) * 100));
      }
    } catch (error) {
      console.error('Erreur globale lors du téléchargement des ressources:', error);
      setGlobalError('Une erreur est survenue lors du téléchargement des ressources.');
    } finally {
      setIsDownloadingAll(false);
    }
  };

  /**
   * Télécharge une ressource spécifique
   * @param resource - Ressource à télécharger
   */
  const downloadSingleResource = async (resource: Resource) => {
    const { id, titre, pdfUrl, videoUrl } = resource;

    if (pdfUrl) {
      await downloadPdf(pdfUrl, `${id}_${titre}.pdf`, id);
    }

    if (videoUrl) {
      saveVideoUrl(videoUrl, `${id}_${titre}_video_url.txt`, id);
    }
  };

  /**
   * Vérifie si toutes les ressources ont été téléchargées
   */
  const allResourcesDownloaded = () => {
    return Object.values(downloadStatus).every(status =>
      status.pdf === 'completed' && status.video === 'completed'
    );
  };

  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <h1>Téléchargement des Ressources en Français</h1>

      {/* Bouton pour télécharger toutes les ressources */}
      <button
        onClick={downloadAllResources}
        disabled={isDownloadingAll || allResourcesDownloaded()}
        style={{
          padding: '10px 20px',
          backgroundColor: isDownloadingAll ? '#cccccc' :
                           allResourcesDownloaded() ? '#28a745' : '#007bff',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: isDownloadingAll || allResourcesDownloaded() ? 'default' : 'pointer',
          fontSize: '16px',
          marginBottom: '20px'
        }}
      >
        {isDownloadingAll ? 'Téléchargement en cours...' :
         allResourcesDownloaded() ? 'Toutes les ressources téléchargées' :
         'Télécharger toutes les ressources'}
      </button>

      {/* Barre de progression */}
      {isDownloadingAll && (
        <div style={{ marginBottom: '20px' }}>
          <div style={{ width: '100%', backgroundColor: '#e9ecef', borderRadius: '4px', height: '20px' }}>
            <div
              style={{
                width: `${downloadProgress}%`,
                backgroundColor: '#007bff',
                borderRadius: '4px',
                height: '100%',
                transition: 'width 0.3s ease'
              }}
            ></div>
          </div>
          <p>{downloadProgress}% terminé</p>
        </div>
      )}

      {/* Affichage des erreurs globales */}
      {globalError && (
        <div style={{ color: 'red', marginBottom: '20px', padding: '10px', backgroundColor: '#f8d7da', borderRadius: '4px' }}>
          {globalError}
        </div>
      )}

      {/* Liste des ressources */}
      <div style={{ marginTop: '20px' }}>
        <h2>Liste des Ressources</h2>
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {resources.map(resource => (
            <li key={resource.id} style={{
              marginBottom: '15px',
              padding: '15px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              backgroundColor: downloadStatus[resource.id]?.pdf === 'error' ||
                               downloadStatus[resource.id]?.video === 'error' ?
                              '#fff3cd' : 'white'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>{resource.titre.replace(/_/g, ' ')}</strong>
                <button
                  onClick={() => downloadSingleResource(resource)}
                  disabled={
                    !resource.pdfUrl && !resource.videoUrl ||
                    (downloadStatus[resource.id]?.pdf === 'completed' && downloadStatus[resource.id]?.video === 'completed')
                  }
                  style={{
                    padding: '5px 10px',
                    backgroundColor: !resource.pdfUrl && !resource.videoUrl ||
                                     (downloadStatus[resource.id]?.pdf === 'completed' && downloadStatus[resource.id]?.video === 'completed') ?
                                    '#cccccc' : '#007bff',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: !resource.pdfUrl && !resource.videoUrl ||
                            (downloadStatus[resource.id]?.pdf === 'completed' && downloadStatus[resource.id]?.video === 'completed') ?
                           'default' : 'pointer'
                  }}
                >
                  {downloadStatus[resource.id]?.pdf === 'completed' && downloadStatus[resource.id]?.video === 'completed' ?
                   'Téléchargé' : 'Télécharger'}
                </button>
              </div>

              {/* Détails de la ressource */}
              <div style={{ marginTop: '10px' }}>
                {resource.pdfUrl && (
                  <div style={{ marginBottom: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: '5px' }}>
                      <span style={{ marginRight: '10px' }}>PDF:</span>
                      <a
                        href={resource.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ marginRight: '10px', color: '#007bff' }}
                      >
                        Lien PDF
                      </a>
                      <span style={{
                        color: downloadStatus[resource.id]?.pdf === 'completed' ? 'green' :
                               downloadStatus[resource.id]?.pdf === 'error' ? 'red' : 'orange'
                      }}>
                        {downloadStatus[resource.id]?.pdf === 'completed' ? 'Téléchargé' :
                         downloadStatus[resource.id]?.pdf === 'error' ? 'Erreur' : 'En attente'}
                      </span>
                    </div>
                  </div>
                )}
                {resource.videoUrl && (
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <span style={{ marginRight: '10px' }}>Vidéo:</span>
                      <a
                        href={resource.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ marginRight: '10px', color: '#007bff' }}
                      >
                        Lien Vidéo
                      </a>
                      <span style={{
                        color: downloadStatus[resource.id]?.video === 'completed' ? 'green' :
                               downloadStatus[resource.id]?.video === 'error' ? 'red' : 'orange'
                      }}>
                        {downloadStatus[resource.id]?.video === 'completed' ? 'URL enregistrée' :
                         downloadStatus[resource.id]?.video === 'error' ? 'Erreur' : 'En attente'}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default ResourceDownloader;