import { useState } from "react";
import { getContract } from "./utils/contract";

function App() {
  const [file, setFile] = useState(null);
  const [hash, setHash] = useState("");
  const [owner, setOwner] = useState("");
  const [timestamp, setTimestamp] = useState("");
  const [status, setStatus] = useState("");

  // 🔐 Generate SHA-256 Hash
  const generateHash = async () => {
    if (!file) {
      alert("Please upload a file first");
      return;
    }

    const buffer = await file.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);

    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

    setHash(hashHex);
  };

  // 🔗 Connect Wallet
  const connectWallet = async () => {
    if (!window.ethereum) {
      alert("MetaMask not installed");
      return;
    }

    try {
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      console.log("Connected:", accounts[0]);
      alert("Wallet Connected");
    } catch (error) {
      console.log(error);
    }
  };

  // 🧾 Store hash
  const storeHash = async () => {
    if (!hash) {
      alert("Generate hash first");
      return;
    }

    try {
      const contract = await getContract();
      const tx = await contract.storeHash("0x" + hash);
      await tx.wait();

      alert("✅ Hash stored on blockchain");
    } catch (err) {
      console.log(err);
      alert("Error storing hash");
    }
  };

  // 🔍 Verify hash
  const verifyHash = async () => {
    if (!hash) {
      alert("Generate hash first");
      return;
    }

    try {
      const contract = await getContract();
      const result = await contract.verifyHash("0x" + hash);

      if (result.exists) {
        setStatus("authentic");
        setOwner(result.owner);
        setTimestamp(Number(result.time));
      } else {
        setStatus("tampered");
        setOwner("");
        setTimestamp("");
      }
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black text-white flex items-center justify-center">
      <div className="bg-gray-800 p-8 rounded-2xl shadow-xl w-[420px] text-center">
        
        <h1 className="text-2xl font-bold mb-2">
          📄 Document Verification
        </h1>
        
        <p className="text-gray-400 mb-6">
          Secure your files using blockchain hashing
        </p>

        {/* Connect Wallet */}
        <button
          onClick={connectWallet}
          className="w-full bg-purple-500 hover:bg-purple-600 px-4 py-2 rounded-lg mb-4"
        >
          Connect Wallet
        </button>

        {/* Upload */}
        <label className="block border-2 border-dashed border-gray-600 rounded-lg p-6 cursor-pointer hover:border-blue-400 transition mb-4">
          <input
            type="file"
            className="hidden"
            onChange={(e) => setFile(e.target.files[0])}
          />
          <p className="text-gray-300">
            {file ? file.name : "Click to upload file"}
          </p>
        </label>

        {/* Buttons */}
        <button
          onClick={generateHash}
          className="w-full bg-blue-500 hover:bg-blue-600 px-4 py-2 rounded-lg mb-3"
        >
          Generate Hash
        </button>

        <button
          onClick={storeHash}
          className="w-full bg-purple-500 hover:bg-purple-600 px-4 py-2 rounded-lg mb-3"
        >
          Store Hash
        </button>

        <button
          onClick={verifyHash}
          className="w-full bg-green-500 hover:bg-green-600 px-4 py-2 rounded-lg"
        >
          Verify File
        </button>

        {/* Hash Output */}
        {hash && (
          <div className="bg-black p-3 rounded text-sm break-all mt-4">
            {hash}
          </div>
        )}

        {/* Result Output */}
        {status && (
          <div className="mt-4 p-4 rounded bg-gray-900 text-left text-sm">
            
            {status === "authentic" ? (
              <>
                <p className="text-green-400 font-semibold mb-2">
                  ✅ File is Authentic
                </p>
                <p>
                  <strong>Owner:</strong>{" "}
                  {owner.slice(0,6)}...{owner.slice(-4)}
                </p>
                <p>
                  <strong>Timestamp:</strong>{" "}
                  {new Date(timestamp * 1000).toLocaleString()}
                </p>
              </>
            ) : (
              <p className="text-red-400 font-semibold">
                ❌ File is Tampered
              </p>
            )}

          </div>
        )}

      </div>
    </div>
  );
}

export default App;