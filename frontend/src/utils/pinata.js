import axios from 'axios';

const PINATA_API_KEY = import.meta.env.VITE_PINATA_API_KEY;
const PINATA_SECRET_API_KEY = import.meta.env.VITE_PINATA_SECRET_API_KEY;

/**
 * Uploads a JSON object (Metadata) to IPFS via Pinata
 * @param {Object} metadata - The campaign metadata
 * @returns {Promise<string>} - The IPFS URI (e.g., ipfs://Qm...)
 */
export const uploadJSONToIPFS = async (metadata) => {
    const url = `https://api.pinata.cloud/pinning/pinJSONToIPFS`;

    const data = JSON.stringify({
        pinataContent: metadata,
        pinataMetadata: {
            name: `Campaign_Metadata_${Date.now()}`
        }
    });

    try {
        const response = await axios.post(url, data, {
            headers: {
                'Content-Type': 'application/json',
                pinata_api_key: PINATA_API_KEY,
                pinata_secret_api_key: PINATA_SECRET_API_KEY
            }
        });

        return `ipfs://${response.data.IpfsHash}`;
    } catch (error) {
        console.error("Error uploading metadata to Pinata:", error);
        throw new Error("Failed to upload metadata to IPFS");
    }
};

/**
 * Uploads an image file to IPFS via Pinata
 * @param {File} file - The image file to upload
 * @returns {Promise<string>} - The IPFS URI (e.g., ipfs://Qm...)
 */
export const uploadImageToIPFS = async (file) => {
    if (!file) throw new Error("No file provided");

    const url = `https://api.pinata.cloud/pinning/pinFileToIPFS`;

    let data = new FormData();
    data.append('file', file);

    const metadata = JSON.stringify({
        name: `Campaign_Image_${Date.now()}_${file.name}`,
    });
    data.append('pinataMetadata', metadata);

    const pinataOptions = JSON.stringify({
        cidVersion: 0,
    });
    data.append('pinataOptions', pinataOptions);

    try {
        const response = await axios.post(url, data, {
            headers: {
                'Content-Type': `multipart/form-data; boundary=${data._boundary}`,
                pinata_api_key: PINATA_API_KEY,
                pinata_secret_api_key: PINATA_SECRET_API_KEY
            }
        });
        return `ipfs://${response.data.IpfsHash}`;
    } catch (error) {
        console.error("Error uploading image to Pinata:", error);
        throw new Error("Failed to upload image to IPFS");
    }
};
