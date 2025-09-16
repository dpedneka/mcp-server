const fs = require('fs').promises;
const path = require('path');
const fetch = require('node-fetch');

async function testSnapshot() {
    try {
        // Read the test HTML file
        const htmlContent = await fs.readFile(path.join(__dirname, 'public', 'test.html'), 'utf8');

        // Send the HTML content to the snapshot endpoint
        const response = await fetch('http://localhost:3000/snapshot', {
            method: 'POST',
            headers: {
                'Content-Type': 'text/html'
            },
            body: htmlContent
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        // Save the snapshot
        const buffer = await response.buffer();
        await fs.writeFile(path.join(__dirname, 'test-snapshot.png'), buffer);
        console.log('Snapshot saved as test-snapshot.png');

    } catch (error) {
        console.error('Error:', error);
    }
}

testSnapshot();
