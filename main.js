// main.js

const fs = require('fs');

// Helper function to convert a string from a given base to a BigInt
function baseToBigInt(str, base) {
    let result = 0n;
    const digits = "0123456789abcdefghijklmnopqrstuvwxyz";
    const baseBigInt = BigInt(base);
    
    // Convert string to lowercase for bases > 10
    str = str.toLowerCase();

    for (let i = 0; i < str.length; i++) {
        const digit = str[i];
        const digitValue = BigInt(digits.indexOf(digit));
        
        result = result * baseBigInt + digitValue;
    }
    return result;
}

// The core logic to solve for the constant 'C' given a JSON file
function solvePolynomial(filename) {
    try {
        // Step 1: Read and parse the JSON file
        const dataString = fs.readFileSync(filename, 'utf8');
        const data = JSON.parse(dataString);
        const k = data.keys.k;

        // Step 2: Extract and decode the points
        const points = [];
        // Iterate through all the provided points in the JSON
        for (const key in data) {
            if (!isNaN(key)) { // Check if the key is a number
                const pointData = data[key];
                const x = BigInt(key);
                // Use the new helper function for correct base conversion
                const y = baseToBigInt(pointData.value, pointData.base);
                points.push({ x, y });
            }
        }
        
        // We only need 'k' points for the calculation
        const requiredPoints = points.slice(0, k);

        // Step 3: Calculate the secret 'C' using Lagrange Interpolation at x=0
        let C = 0n; // Initialize with BigInt
        
        for (let j = 0; j < k; j++) {
            const { x: xj, y: yj } = requiredPoints[j];
            
            let productTerm = 1n;
            for (let i = 0; i < k; i++) {
                if (i !== j) {
                    const xi = requiredPoints[i].x;
                    productTerm *= (0n - xi);
                    productTerm /= (xj - xi);
                }
            }
            C += yj * productTerm;
        }

        console.log(`Solution for ${filename}:`);
        console.log(`  k = ${k}`);
        console.log("  The secret C is:", C.toString());
        console.log("\n-------------------\n");

    } catch (error) {
        console.error(`An error occurred while processing ${filename}:`, error.message);
    }
}

// Call the function for each test case file
solvePolynomial('first_testcase.json');
solvePolynomial('second_testcase.json');