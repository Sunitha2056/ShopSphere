
package com.shopsphere.service;

import com.shopsphere.enums.DocumentType;
import com.shopsphere.model.Business;
import com.shopsphere.model.BusinessDocument;
import com.shopsphere.repository.BusinessDocumentRepository;
import com.shopsphere.repository.BusinessRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Set;
import java.util.UUID;

@Service
public class DocumentStorageService {

    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024;

    private static final Set<String> ALLOWED_EXTENSIONS =
            Set.of("pdf", "jpg", "jpeg", "png");

    private final BusinessRepository businessRepository;
    private final BusinessDocumentRepository documentRepository;
    private final Path uploadDirectory;

    public DocumentStorageService(
            BusinessRepository businessRepository,
            BusinessDocumentRepository documentRepository,
            @Value("${app.upload.dir:./private-uploads}") String uploadDir) {

        this.businessRepository = businessRepository;
        this.documentRepository = documentRepository;

        this.uploadDirectory = Paths.get(uploadDir)
                .toAbsolutePath()
                .normalize();

        try {
            Files.createDirectories(this.uploadDirectory);
        } catch (IOException e) {
            throw new IllegalStateException(
                    "Could not initialize document storage.", e);
        }
    }

    @Transactional
    public BusinessDocument uploadDocument(
            Long businessId,
            DocumentType documentType,
            MultipartFile file) throws IOException {

        if (businessId == null || documentType == null || file == null
                || file.isEmpty()) {
            throw new IllegalArgumentException(
                    "Business, document type and file are required.");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException(
                    "Maximum document size is 5 MB.");
        }

        Business business = businessRepository.findById(businessId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Business not found."));

        String originalName = file.getOriginalFilename();

        if (originalName == null || originalName.isBlank()) {
            throw new IllegalArgumentException(
                    "Invalid file name.");
        }

        String cleanName = Paths.get(originalName)
                .getFileName()
                .toString();

        int dotIndex = cleanName.lastIndexOf('.');

        if (dotIndex < 0) {
            throw new IllegalArgumentException(
                    "Only PDF, JPG and PNG files are allowed.");
        }

        String extension = cleanName.substring(dotIndex + 1)
                .toLowerCase();

        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new IllegalArgumentException(
                    "Only PDF, JPG and PNG files are allowed.");
        }

        byte[] content = file.getBytes();

        if (!isValidFileContent(content, extension)) {
            throw new IllegalArgumentException(
                    "File content does not match its extension.");
        }

        String storedName = UUID.randomUUID()
                + "." + extension;

        Path destination = uploadDirectory
                .resolve(storedName)
                .normalize();

        if (!destination.startsWith(uploadDirectory)) {
            throw new IllegalArgumentException(
                    "Invalid storage path.");
        }

        Files.write(destination, content);

        try {
            BusinessDocument document = new BusinessDocument();

            document.setBusinessId(business.getBusinessId());
            document.setDocumentType(documentType);
            document.setFileName(cleanName);
            document.setStoragePath(destination.toString());
            document.setContentType(file.getContentType());
            document.setFileSize(file.getSize());

            return documentRepository.save(document);

        } catch (RuntimeException e) {
            Files.deleteIfExists(destination);
            throw e;
        }
    }

    private boolean isValidFileContent(
            byte[] data, String extension) {

        if (data.length < 4) {
            return false;
        }

        if (extension.equals("pdf")) {
            return data.length >= 5
                    && data[0] == '%'
                    && data[1] == 'P'
                    && data[2] == 'D'
                    && data[3] == 'F'
                    && data[4] == '-';
        }

        if (extension.equals("jpg") || extension.equals("jpeg")) {
            return (data[0] & 0xFF) == 0xFF
                    && (data[1] & 0xFF) == 0xD8
                    && (data[2] & 0xFF) == 0xFF;
        }

        if (extension.equals("png")) {
            return (data[0] & 0xFF) == 0x89
                    && data[1] == 0x50
                    && data[2] == 0x4E
                    && data[3] == 0x47;
        }

        return false;
    }
}
