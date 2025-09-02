import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useDropzone } from 'react-dropzone';
import { FileText, Download, Trash2, UploadCloud, Search, Paperclip, X, LoaderCircle, AlertTriangle } from 'lucide-react';

const getTypeIcon = (type) => {
    switch (type) {
        case 'ordonnance': return <FileText className="text-blue-500 drop-shadow-sm" />;
        case 'analyse': return <FileText className="text-emerald-500 drop-shadow-sm" />;
        case 'facture': return <FileText className="text-rose-500 drop-shadow-sm" />;
        case 'imagerie': return <FileText className="text-violet-500 drop-shadow-sm" />;
        default: return <Paperclip className="text-slate-500 drop-shadow-sm" />;
    }
};

// ===================================================================================
// SOUS-COMPOSANT : Modale d'upload
// ===================================================================================
const UploadModal = ({ isOpen, onClose, onUploadSuccess }) => {
    const [files, setFiles] = useState([]);
    const [nomDocument, setNomDocument] = useState('');
    const [typeDocument, setTypeDocument] = useState('autre');
    const [uploading, setUploading] = useState(false);
    const patient = JSON.parse(localStorage.getItem('user'));

    const onDrop = useCallback(acceptedFiles => {
        setFiles(acceptedFiles);
        if (acceptedFiles.length > 0 && !nomDocument) {
            setNomDocument(acceptedFiles[0].name.replace(/\.[^/.]+$/, "")); // Nom du fichier sans extension
        }
    }, [nomDocument]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'application/pdf': ['.pdf'],
            'image/jpeg': ['.jpeg', '.jpg'],
            'image/png': ['.png'],
        },
        maxFiles: 1
    });

    const handleUpload = async () => {
        if (files.length === 0 || !nomDocument || !typeDocument) {
            alert("Veuillez sélectionner un fichier et remplir tous les champs.");
            return;
        }

        setUploading(true);
        const formData = new FormData();
        formData.append('patient_id', patient.id); // D'abord les champs texte
        formData.append('nom_document', nomDocument);
        formData.append('type_document', typeDocument);
        formData.append('source', 'Patient');
        formData.append('fichier_document', files[0]); // Ensuite le fichier

        try {
            await axios.post('/api/documents', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            onUploadSuccess();
            onClose();
        } catch (error) {
            console.error("Erreur lors de l'upload:", error);
            alert("Erreur lors de l'upload du document.");
        } finally {
            setUploading(false);
        }
    };
    
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-in fade-in duration-300" onClick={onClose}>
            <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl w-full max-w-lg border border-slate-200/50 dark:border-slate-700/50 animate-in zoom-in-95 duration-300" onClick={e => e.stopPropagation()}>
                <header className="p-6 border-b border-slate-200/80 dark:border-slate-700/80 flex justify-between items-center bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-700 rounded-t-3xl">
                    <div>
                        <h2 className="text-xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 dark:from-white dark:to-slate-200 bg-clip-text text-transparent">Ajouter un document</h2>
                        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Téléchargez vos documents médicaux</p>
                    </div>
                    <button 
                        onClick={onClose} 
                        className="p-2 rounded-full hover:bg-white/80 dark:hover:bg-slate-600/80 transition-all duration-200 hover:scale-110 active:scale-95 shadow-sm"
                    >
                        <X className="h-5 w-5 text-slate-600 dark:text-slate-300" />
                    </button>
                </header>
                
                <div className="p-6 space-y-6">
                    <div 
                        {...getRootProps()} 
                        className={`p-12 border-2 border-dashed rounded-2xl text-center cursor-pointer transition-all duration-300 transform hover:scale-[1.02] ${
                            isDragActive 
                                ? 'border-blue-400 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 shadow-lg' 
                                : 'border-slate-300 dark:border-slate-600 hover:border-blue-300 hover:bg-gradient-to-br hover:from-slate-50 hover:to-blue-50 dark:hover:from-slate-800 dark:hover:to-slate-700'
                        }`}
                    >
                        <input {...getInputProps()} />
                        <div className="space-y-4">
                            <div className="relative">
                                <UploadCloud className="mx-auto h-16 w-16 text-slate-400 transition-all duration-300 hover:text-blue-500 hover:scale-110" />
                                {isDragActive && (
                                    <div className="absolute inset-0 rounded-full bg-blue-500/20 animate-ping"></div>
                                )}
                            </div>
                            {files.length > 0 ? (
                                <div className="space-y-2">
                                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{files[0].name}</p>
                                    <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                                        <div className="bg-gradient-to-r from-blue-500 to-indigo-500 h-2 rounded-full w-full animate-pulse"></div>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    <p className="text-base font-medium text-slate-700 dark:text-slate-300">Glissez-déposez votre fichier ici</p>
                                    <p className="text-sm text-slate-500 dark:text-slate-400">ou cliquez pour parcourir</p>
                                    <p className="text-xs text-slate-400 dark:text-slate-500">PDF, JPG, PNG jusqu'à 10MB</p>
                                </div>
                            )}
                        </div>
                    </div>
                    
                    <div className="space-y-2">
                        <label htmlFor="nomDocument" className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                            Nom du document
                        </label>
                        <input 
                            type="text" 
                            id="nomDocument" 
                            value={nomDocument} 
                            onChange={(e) => setNomDocument(e.target.value)} 
                            className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 shadow-sm hover:shadow-md"
                            placeholder="Entrez le nom du document"
                        />
                    </div>
                    
                    <div className="space-y-2">
                        <label htmlFor="typeDocument" className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                            Catégorie
                        </label>
                        <select 
                            id="typeDocument" 
                            value={typeDocument} 
                            onChange={(e) => setTypeDocument(e.target.value)} 
                            className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 shadow-sm hover:shadow-md"
                        >
                            <option value="autre">Autre</option>
                            <option value="ordonnance">Ordonnance</option>
                            <option value="analyse">Résultat d'analyse</option>
                            <option value="imagerie">Imagerie médicale</option>
                            <option value="facture">Facture</option>
                        </select>
                    </div>
                </div>
                
                <footer className="p-6 border-t border-slate-200/80 dark:border-slate-700/80 bg-gradient-to-r from-slate-50 to-blue-50 dark:from-slate-800 dark:to-slate-700 rounded-b-3xl">
                    <div className="flex justify-end space-x-3">
                        <button 
                            onClick={onClose}
                            className="px-6 py-3 text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-600 border border-slate-300 dark:border-slate-500 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-500 transition-all duration-200 font-medium shadow-sm hover:shadow-md active:scale-95"
                        >
                            Annuler
                        </button>
                        <button 
                            onClick={handleUpload} 
                            disabled={uploading} 
                            className="flex items-center gap-3 px-6 py-3 text-white bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl hover:from-blue-700 hover:to-indigo-700 disabled:from-slate-400 disabled:to-slate-500 transition-all duration-200 font-medium shadow-lg hover:shadow-xl active:scale-95 disabled:cursor-not-allowed"
                        >
                            {uploading ? (
                                <>
                                    <LoaderCircle className="animate-spin h-5 w-5" />
                                    Envoi en cours...
                                </>
                            ) : (
                                <>
                                    <UploadCloud className="h-5 w-5" />
                                    Envoyer le document
                                </>
                            )}
                        </button>
                    </div>
                </footer>
            </div>
        </div>
    );
};

// ===================================================================================
// COMPOSANT PRINCIPAL : Documents
// ===================================================================================
const Documents = () => {
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const patient = JSON.parse(localStorage.getItem('user'));

    const fetchDocuments = useCallback(async () => {
        if (!patient?.id) {
            setError("Impossible de trouver l'identifiant du patient.");
            setLoading(false);
            return;
        }
        try {
            setLoading(true);
            const response = await axios.get(`/api/documents/patient/${patient.id}`);
            setDocuments(response.data);
            setError(null);
        } catch (err) {
            console.error("Erreur de récupération des documents:", err);
            setError("Impossible de charger les documents.");
        } finally {
            setLoading(false);
        }
    }, [patient?.id]);

    useEffect(() => {
        fetchDocuments();
    }, [fetchDocuments]);

    const handleDelete = async (docId) => {
        if (window.confirm("Êtes-vous sûr de vouloir supprimer ce document ?")) {
            try {
                await axios.delete(`/api/documents/${docId}`);
                fetchDocuments(); // Recharger la liste
            } catch (err) {
                console.error("Erreur suppression document:", err);
                alert("Erreur lors de la suppression.");
            }
        }
    };
    
    const handleDownload = (docPath, docName) => {
        // L'URL doit être construite correctement pour pointer vers le backend
        const fileUrl = `http://localhost:5000/${docPath.replace(/\\/g, '/')}`;
        const link = document.createElement('a');
        link.href = fileUrl;
        link.setAttribute('download', docName); // Nom du fichier lors du téléchargement
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const filteredDocuments = documents.filter(doc =>
        doc.nom_document.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="bg-gradient-to-br from-white via-slate-50 to-blue-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 shadow-2xl rounded-3xl overflow-hidden h-full flex flex-col border border-slate-200/50 dark:border-slate-700/50">
            <UploadModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onUploadSuccess={fetchDocuments} />
            
            {/* Header avec gradient et effets visuels */}
            <header className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-8 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600/90 to-purple-600/90"></div>
                <div className="absolute top-0 left-0 w-full h-full">
                    <div className="absolute top-4 left-4 w-32 h-32 bg-white/10 rounded-full blur-xl"></div>
                    <div className="absolute bottom-4 right-4 w-24 h-24 bg-white/5 rounded-full blur-lg"></div>
                </div>
                
                <div className="relative z-10 flex justify-between items-start">
                    <div className="space-y-3">
                        <div className="flex items-center space-x-3">
                            <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm">
                                <FileText className="h-8 w-8 text-white" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-white drop-shadow-sm">Gestion des Documents</h1>
                                <p className="text-blue-100 text-lg font-medium">Vos documents médicaux en sécurité</p>
                            </div>
                        </div>
                        <p className="text-blue-100/80 text-sm max-w-md">
                            Consultez, ajoutez et gérez facilement tous vos documents médicaux importants.
                        </p>
                    </div>
                    
                    <button 
                        onClick={() => setIsModalOpen(true)} 
                        className="group flex items-center gap-3 px-6 py-4 text-sm font-semibold text-blue-600 bg-white rounded-2xl hover:bg-blue-50 active:scale-95 transition-all duration-300 shadow-lg hover:shadow-xl backdrop-blur-sm border border-white/20"
                    >
                        <UploadCloud className="h-6 w-6 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12" />
                        <span>Ajouter un document</span>
                    </button>
                </div>
            </header>

            {/* Barre de recherche stylisée */}
            <div className="p-6 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-b border-slate-200/50 dark:border-slate-700/50">
                <div className="relative max-w-md">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Rechercher un document..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 border border-slate-300 dark:border-slate-600 rounded-2xl bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 shadow-sm hover:shadow-md"
                    />
                </div>
            </div>

            {/* Contenu principal */}
            <div className="flex-grow overflow-hidden p-6">
                <div className="h-full overflow-y-auto scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-600 scrollbar-track-transparent">
                    {loading && (
                        <div className="flex flex-col items-center justify-center h-full space-y-4">
                            <div className="relative">
                                <LoaderCircle className="h-16 w-16 animate-spin text-blue-500" />
                                <div className="absolute inset-0 h-16 w-16 animate-ping rounded-full bg-blue-500/20"></div>
                            </div>
                            <p className="text-slate-600 dark:text-slate-400 font-medium">Chargement de vos documents...</p>
                        </div>
                    )}
                    
                    {error && (
                        <div className="flex flex-col items-center justify-center h-full space-y-4 text-center">
                            <div className="p-4 bg-red-100 dark:bg-red-900/20 rounded-2xl">
                                <AlertTriangle className="h-12 w-12 text-red-500 mx-auto" />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-red-600 dark:text-red-400">Erreur de chargement</h3>
                                <p className="text-red-500 dark:text-red-300">{error}</p>
                            </div>
                        </div>
                    )}
                    
                    {!loading && !error && (
                        <div className="space-y-3">
                            {filteredDocuments.length > 0 ? (
                                filteredDocuments.map((doc, index) => (
                                    <div 
                                        key={doc.id} 
                                        className="group p-5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/50 dark:border-slate-700/50 hover:border-blue-300 dark:hover:border-blue-600 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/10 hover:-translate-y-1 animate-in slide-in-from-bottom duration-300"
                                        style={{ animationDelay: `${index * 50}ms` }}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-4 flex-1">
                                                <div className="p-3 bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-600 rounded-xl group-hover:scale-110 transition-transform duration-300">
                                                    {getTypeIcon(doc.type_document)}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h3 className="font-semibold text-slate-800 dark:text-white text-lg truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-200">
                                                        {doc.nom_document}
                                                    </h3>
                                                    <div className="flex items-center gap-4 mt-2 text-sm text-slate-500 dark:text-slate-400">
                                                        <span className="flex items-center gap-1">
                                                            📅 {new Date(doc.date_upload).toLocaleDateString('fr-FR')}
                                                        </span>
                                                        <span className="flex items-center gap-1">
                                                            👤 {doc.source}
                                                        </span>
                                                        <span className="flex items-center gap-1">
                                                            📊 {doc.taille_fichier_ko} KB
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            
                                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                                <button 
                                                    onClick={() => handleDownload(doc.chemin_fichier, doc.nom_document)} 
                                                    className="p-3 text-slate-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-xl transition-all duration-200 hover:scale-110 active:scale-95"
                                                    title="Télécharger"
                                                >
                                                    <Download className="h-5 w-5" />
                                                </button>
                                                <button 
                                                    onClick={() => handleDelete(doc.id)} 
                                                    className="p-3 text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all duration-200 hover:scale-110 active:scale-95"
                                                    title="Supprimer"
                                                >
                                                    <Trash2 className="h-5 w-5" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="flex flex-col items-center justify-center h-full py-16 space-y-6">
                                    <div className="p-6 bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-600 rounded-3xl">
                                        <FileText className="h-16 w-16 text-slate-400" />
                                    </div>
                                    <div className="text-center space-y-2">
                                        <h3 className="text-xl font-semibold text-slate-700 dark:text-slate-300">Aucun document trouvé</h3>
                                        <p className="text-slate-500 dark:text-slate-400">
                                            {searchTerm ? 'Aucun document ne correspond à votre recherche.' : 'Commencez par ajouter votre premier document.'}
                                        </p>
                                    </div>
                                    {!searchTerm && (
                                        <button 
                                            onClick={() => setIsModalOpen(true)}
                                            className="flex items-center gap-2 px-6 py-3 text-white bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl active:scale-95"
                                        >
                                            <UploadCloud className="h-5 w-5" />
                                            Ajouter votre premier document
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Documents;

