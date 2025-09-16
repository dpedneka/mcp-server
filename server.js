const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const puppeteer = require("puppeteer");
const path = require("path");
const fs = require("fs").promises;

// Load environment variables
dotenv.config();

const app = express();

// Create uploads and snapshots directories if they don't exist
const uploadsDir = path.join(__dirname, "uploads");
const snapshotsDir = path.join(__dirname, "snapshots");

(async () => {
  await fs.mkdir(uploadsDir, { recursive: true });
  await fs.mkdir(snapshotsDir, { recursive: true });
})();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.text({ type: "text/html" }));

// MCP routes
app.post("/v1/generate", async (req, res) => {
  try {
    const { messages, parameters } = req.body;

    // For this basic implementation, we'll just echo back the messages
    // In a real implementation, you would process these with your model
    const response = {
      response: {
        content: "This is a sample response from the MCP server",
        role: "assistant",
      },
      usage: {
        prompt_tokens: 0,
        completion_tokens: 0,
        total_tokens: 0,
      },
    };

    res.json(response);
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.post("/v1/embeddings", async (req, res) => {
  try {
    const { text } = req.body;

    // For this basic implementation, we'll return dummy embeddings
    // In a real implementation, you would generate actual embeddings
    const response = {
      embeddings: [0.1, 0.2, 0.3], // Sample embedding vector
      usage: {
        prompt_tokens: 0,
        total_tokens: 0,
      },
    };

    res.json(response);
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// HTML snapshot endpoint
app.post("/snapshot", async (req, res) => {
  let browser = null;
  let page = null;
  let snapshotFile = null;

  try {
    const htmlContent = req.body;
    if (!htmlContent) {
      return res.status(400).json({ error: "No HTML content provided" });
    }

    const htmlFile = path.join(__dirname, "public", "test.html");
    console.log("Writing HTML content to:", htmlFile);
    snapshotFile = path.join(snapshotsDir, `${Date.now()}.png`);

    // Launch browser with robust configuration
    browser = await puppeteer.launch({
      headless: "new",
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-gpu",
        "--no-first-run",
        "--no-zygote",
        "--single-process",
      ],
      ignoreHTTPSErrors: true,
      executablePath: process.env.CHROME_BIN || null,
    });

    // Create new page with error handling
    page = await browser.newPage();

    // Set viewport size
    await page.setViewport({
      width: 1920,
      height: 1080,
    });

    // Load the HTML file with timeout
    await page.goto(`file://${htmlFile}`, {
      waitUntil: "networkidle0",
      timeout: 30000,
    });

    // Wait for any potential dynamic content using setTimeout
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Ensure the snapshots directory exists
    await fs.mkdir(snapshotsDir, { recursive: true });

    // Take and save screenshot
    await page.screenshot({
      path: snapshotFile,
      fullPage: true,
    });
    console.log("Screenshot saved to:", snapshotFile);

    // Read the saved screenshot
    const screenshot = await fs.readFile(snapshotFile);
    console.log("Screenshot read, size:", screenshot.length);

    // Send the screenshot
    res.writeHead(200, {
      "Content-Type": "image/png",
      "Content-Length": screenshot.length,
    });
    res.end(screenshot);

    // Keep the snapshot file in the snapshots folder
    console.log("Snapshot preserved at:", snapshotFile);
  } catch (error) {
    console.error("Error generating snapshot:", error);
    res.status(500).json({
      error: "Error generating snapshot",
      details: error.message,
    });
  } finally {
    // Clean up browser resources
    try {
      if (page) await page.close();
      if (browser) await browser.close();
      console.log("Browser resources cleaned up");
    } catch (cleanupError) {
      console.error("Error during browser cleanup:", cleanupError);
    }
  }
});

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`MCP Server running on port ${PORT}`);
});
