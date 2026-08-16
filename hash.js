const fs = require("fs");
const crypto = require("crypto");
const hre = require("hardhat");

function generateFileHash(filePath) {
    const fileBuffer = fs.readFileSync(filePath);
    const hash = crypto.createHash("sha256");
    hash.update(fileBuffer);
    return hash.digest("hex");
}

async function main() {
    const readline = require("readline");

    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    rl.question("Enter file path: ", async (filePath) => {
        try {
            const rawHash = generateFileHash(filePath);
            const hash = "0x" + rawHash;

            console.log("Generated Hash:", hash);

            const contract = await hre.ethers.getContractAt(
                "DocumentVerify",
                "0x5FbDB2315678afecb367f032d93F642f64180aa3"
            );

            const result = await contract.verifyHash(hash);

            if (result.exists) {
                console.log("✅ File is AUTHENTIC");
                console.log("Owner:", result.owner);
                console.log("Timestamp:", result.time.toString());
            } else {
                console.log("❌ File is NOT authentic");
            }

        } catch (err) {
            console.error("Error:", err.message);
        }

        rl.close();
    });
}
main();

