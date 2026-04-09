const fs = require("fs");
const path = require("path");

const jobsPath = path.join(__dirname, "../data/jobs.json");
const jobVectorsPath = path.join(__dirname, "../data/job-vectors.json");

function readJobs() {
    try {
        return JSON.parse(fs.readFileSync(jobsPath, "utf-8"));
    } catch {
        return [];
    }
}

function writeJobs(jobs) {
    fs.writeFileSync(jobsPath, JSON.stringify(jobs, null, 2), "utf-8");
}

function readJobVectors() {
    try {
        return JSON.parse(fs.readFileSync(jobVectorsPath, "utf-8"));
    } catch {
        return [];
    }
}

function writeJobVectors(vectors) {
    fs.writeFileSync(jobVectorsPath, JSON.stringify(vectors, null, 2), "utf-8");
}

// POST /api/jobs - Create new job posting
exports.createJob = (req, res) => {
    try {
        const { title, company, description, experienceLevel, location, remote, skills, taskRequirements } = req.body;

        if (!title || !company || !skills || !taskRequirements) {
            return res.status(400).json({ error: "Missing required fields" });
        }

        const jobs = readJobs();
        const jobId = `j_${Date.now()}`;
        const jobVectorId = `jv_${Date.now()}`;

        const newJob = {
            id: jobId,
            title,
            company,
            description: description || "",
            experienceLevel: experienceLevel || "Mid",
            location: location || "Remote",
            remote: remote || false,
            skills,
            taskRequirements,
            jobVectorId,
            createdAt: new Date().toISOString(),
        };

        // Create job vector
        const jobVectors = readJobVectors();
        const jobVector = {
            id: jobVectorId,
            jobId,
            vector: [
                taskRequirements.visualMonitoring,
                taskRequirements.phoneCalls,
                taskRequirements.fineMotorInput,
                taskRequirements.sustainedFocus,
                taskRequirements.verbalCommunication,
            ],
            dimensions: taskRequirements,
            generatedAt: new Date().toISOString(),
        };

        jobs.push(newJob);
        jobVectors.push(jobVector);
        writeJobs(jobs);
        writeJobVectors(jobVectors);

        res.json({
            success: true,
            message: "Job created successfully",
            data: newJob,
        });
    } catch (error) {
        console.error("Error creating job:", error);
        res.status(500).json({ error: "Failed to create job" });
    }
};

// GET /api/jobs - Get all jobs
exports.getJobs = (req, res) => {
    try {
        const jobs = readJobs();
        res.json(jobs);
    } catch (error) {
        console.error("Error retrieving jobs:", error);
        res.status(500).json({ error: "Failed to retrieve jobs" });
    }
};

// GET /api/jobs/:jobId - Get specific job
exports.getJob = (req, res) => {
    try {
        const { jobId } = req.params;
        const jobs = readJobs();
        const job = jobs.find((j) => j.id === jobId);

        if (!job) {
            return res.status(404).json({ error: "Job not found" });
        }

        res.json(job);
    } catch (error) {
        console.error("Error retrieving job:", error);
        res.status(500).json({ error: "Failed to retrieve job" });
    }
};
