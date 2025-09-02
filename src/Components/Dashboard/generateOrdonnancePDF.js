import { PDFDocument, rgb, StandardFonts } from "pdf-lib";

export async function generateOrdonnancePDF({ patient, medicaments, medecin, logoBytes }) {
  if (!patient) throw new Error("Les informations du patient sont requises");
  if (!medicaments?.length) throw new Error("At least one medication is required");

  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595, 842]); // A4

  // Normaliser patient
  const patientData = {
    prenom: patient.prenom || "Prénom",
    nom: patient.nom || "Nom",
    date_naissance: patient.date_naissance
      ? new Date(patient.date_naissance).toLocaleDateString("fr-FR")
      : "Non spécifiée",
  };

  // Polices
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  // Ajouter une police pour le logo texte
  const fontLogo = await pdfDoc.embedFont(StandardFonts.Helvetica);

  // Couleurs
  const primaryColor = rgb(0.1, 0.5, 0.2); 
  const textColor = rgb(0.2, 0.2, 0.2);
  const logoColor = rgb(0.27, 0.35, 0.7); // Couleur bleue pour le logo, similaire à l'image

  // Remplacer le logo image par un texte stylisé
  // Dessiner l'icône + (comme un carré avec un +)
  const centerX = 595 / 2; // Centre de la page
  
  // Dessiner le carré bleu pour l'icône
  page.drawRectangle({
    x: centerX - 60,
    y: 780,
    width: 25,
    height: 25,
    color: logoColor,
    borderWidth: 0,
  });
  
  // Dessiner le + dans le carré
  page.drawText("+", {
    x: centerX - 53,
    y: 783,
    size: 18,
    font: fontBold,
    color: rgb(1, 1, 1), // Blanc
  });
  
  // Dessiner le texte "CabinetPro"
  page.drawText("CabinetPro", {
    x: centerX - 30,
    y: 785,
    size: 18,
    font: fontLogo,
    color: logoColor,
  });

  // Titre
  page.drawText("ORDONNANCE MÉDICALE", {
    x: 180,
    y: 750,
    size: 20,
    font: fontBold,
    color: primaryColor,
  });

  // Infos médecin à gauche
  const nomMedecin = medecin ? `Dr. ${medecin.prenom} ${medecin.nom}` : "Dr. [Nom]";
  page.drawText(nomMedecin, { x: 50, y: 710, size: 12, font: fontBold, color: textColor });
  page.drawText(medecin ? `Spécialité: ${medecin.specialite}` : "Spécialité: [Spécialité]", {
    x: 50, y: 690, size: 12, font, color: textColor
  });
  page.drawText(medecin?.email ? `Email: ${medecin.email}` : "Email: [Email]", {
    x: 50, y: 670, size: 12, font, color: textColor
  });
  page.drawText(medecin?.telephone ? `Tél: ${medecin.telephone}` : "Tél: [Téléphone]", {
    x: 50, y: 650, size: 12, font, color: textColor
  });

  // Infos medecin droites
  if (medecin?.numeroOrdre) {
    page.drawText(`N° ORDRE: ${medecin.numeroOrdre}`, {
      x: 400, y: 710, size: 12, font, color: textColor
    });
  }
  page.drawText(`Date: ${new Date().toLocaleDateString("fr-FR")}`, {
    x: 400, y: 690, size: 12, font, color: textColor
  });

  // Ligne séparation
  page.drawLine({
    start: { x: 50, y: 630 },
    end: { x: 545, y: 630 },
    thickness: 1.2,
    color: primaryColor,
  });

  // Bloc patient
  page.drawText(`Patient: ${patientData.prenom} ${patientData.nom}`, {
    x: 50, y: 600, size: 12, font: fontBold, color: textColor
  });
  page.drawText(`Date de naissance: ${patientData.date_naissance}`, {
    x: 50, y: 580, size: 12, font, color: textColor
  });

  // Médicaments
  page.drawText("MÉDICAMENTS PRESCRITS:", {
    x: 50, y: 540, size: 14, font: fontBold, color: primaryColor
  });

  let yPosition = 510;
  medicaments.forEach((med, index) => {
    page.drawText(`${index + 1}. ${med.nom}`, {
      x: 60, y: yPosition, size: 12, font: fontBold, color: textColor
    });
    page.drawText(`• Posologie: ${med.dose}`, {
      x: 80, y: yPosition - 20, size: 12, font, color: textColor
    });
    page.drawText(`• Durée: ${med.duree}`, {
      x: 80, y: yPosition - 40, size: 12, font, color: textColor
    });
    if (med.instructions) {
      page.drawText(`• Instructions: ${med.instructions}`, {
        x: 80, y: yPosition - 60, size: 12, font, color: textColor
      });
      yPosition -= 80;
    } else {
      yPosition -= 60;
    }
  });

  // Signature
  page.drawLine({
    start: { x: 400, y: 120 },
    end: { x: 520, y: 120 },
    thickness: 1,
    color: textColor,
  });
  page.drawText("Signature et cachet", {
    x: 420, y: 100, size: 10, font, color: textColor
  });

  return await pdfDoc.save();
}
