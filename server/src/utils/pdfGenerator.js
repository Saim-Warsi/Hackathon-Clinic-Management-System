const PDFDocument = require('pdfkit');

const generatePrescriptionPdf = ({ prescription, patient, doctor }, res) => {
  const doc = new PDFDocument({ margin: 50 });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=prescription-${prescription._id}.pdf`);

  doc.pipe(res);

  doc.fontSize(20).text('Clinic Prescription', { align: 'center' });
  doc.moveDown();

  doc.fontSize(12).text(`Prescription ID: ${prescription._id}`);
  doc.text(`Date: ${new Date(prescription.createdAt).toLocaleString()}`);
  doc.moveDown();

  doc.fontSize(14).text('Patient Details');
  doc.fontSize(12).text(`Name: ${patient.name}`);
  doc.text(`Age: ${patient.age}`);
  doc.text(`Gender: ${patient.gender}`);
  doc.moveDown();

  doc.fontSize(14).text('Doctor Details');
  doc.fontSize(12).text(`Name: ${doctor.name}`);
  doc.text(`Specialization: ${doctor.doctorProfile?.specialization || 'General'}`);
  doc.moveDown();

  doc.fontSize(14).text('Diagnosis');
  doc.fontSize(12).text(prescription.diagnosis || 'N/A');
  doc.moveDown();

  doc.fontSize(14).text('Medicines');
  prescription.medicines.forEach((med, index) => {
    doc
      .fontSize(12)
      .text(
        `${index + 1}. ${med.name} | Dosage: ${med.dosage} | Frequency: ${med.frequency || '-'} | Duration: ${med.duration || '-'}`
      );
  });
  doc.moveDown();

  doc.fontSize(14).text('Instructions');
  doc.fontSize(12).text(prescription.instructions || 'N/A');
  doc.moveDown();

  if (prescription.notes) {
    doc.fontSize(14).text('Notes');
    doc.fontSize(12).text(prescription.notes);
    doc.moveDown();
  }

  doc.text('Get well soon!', { align: 'center' });
  doc.end();
};

module.exports = { generatePrescriptionPdf };
