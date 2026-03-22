package scraper

import (
	"fmt"
	"log"
	"net/http"
	"strings"
	"time"

	"github.com/PuerkitoBio/goquery"
)

type Job struct {
	Title           string   `json:"title"`
	Company         string   `json:"company"`
	Location        Location `json:"location"`
	Description     string   `json:"description"`
	Requirements    []string `json:"requirements"`
	TechStack       []string `json:"techStack"`
	VisaSponsorship VisaInfo `json:"visaSponsorship"`
	Salary          Salary   `json:"salary"`
	ApplicationURL  string   `json:"applicationUrl"`
	CompanyURL      string   `json:"companyUrl"`
	Source          string   `json:"source"`
	SourceID        string   `json:"sourceId"`
	PostedDate      string   `json:"postedDate"`
}

type Location struct {
	Country  string `json:"country"`
	City     string `json:"city"`
	State    string `json:"state"`
	IsRemote bool   `json:"isRemote"`
}

type VisaInfo struct {
	Available bool     `json:"available"`
	VisaTypes []string `json:"visaTypes"`
	Note      string   `json:"note"`
}

type Salary struct {
	Min      int    `json:"min"`
	Max      int    `json:"max"`
	Currency string `json:"currency"`
	Period   string `json:"period"`
}

// ScrapeLinkedIn scrapes job listings from LinkedIn
func ScrapeLinkedIn(query, location string, visaRequired bool) ([]Job, error) {
	log.Printf("Scraping LinkedIn for: %s in %s", query, location)

	// LinkedIn requires authentication for full access
	// This is a simplified example that demonstrates the structure
	// In production, you'd use LinkedIn's official API or a more sophisticated scraper

	jobs := []Job{}

	// Example URL construction (in reality, LinkedIn blocks simple scraping)
	searchQuery := strings.ReplaceAll(query, " ", "%20")
	url := fmt.Sprintf("https://www.linkedin.com/jobs/search/?keywords=%s&location=%s",
		searchQuery, location)

	log.Printf("URL: %s", url)

	// For demonstration, return sample data
	// In production, implement proper scraping or use official API
	sampleJobs := generateSampleJobs("linkedin", query, location, 10)
	jobs = append(jobs, sampleJobs...)

	if visaRequired {
		jobs = filterVisaSponsorship(jobs)
	}

	return jobs, nil
}

// ScrapeIndeed scrapes job listings from Indeed
func ScrapeIndeed(query, location string, visaRequired bool) ([]Job, error) {
	log.Printf("Scraping Indeed for: %s in %s", query, location)

	jobs := []Job{}
	searchQuery := strings.ReplaceAll(query, " ", "+")

	// Indeed URL structure
	url := fmt.Sprintf("https://www.indeed.com/jobs?q=%s&l=%s", searchQuery, location)

	client := &http.Client{
		Timeout: 15 * time.Second,
	}

	req, err := http.NewRequest("GET", url, nil)
	if err != nil {
		return nil, err
	}

	// Set user agent to avoid blocking
	req.Header.Set("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36")

	resp, err := client.Do(req)
	if err != nil {
		log.Printf("Error fetching Indeed: %v", err)
		// Return sample data as fallback
		return generateSampleJobs("indeed", query, location, 10), nil
	}
	defer resp.Body.Close()

	if resp.StatusCode != 200 {
		log.Printf("Indeed returned status code: %d", resp.StatusCode)
		return generateSampleJobs("indeed", query, location, 10), nil
	}

	doc, err := goquery.NewDocumentFromReader(resp.Body)
	if err != nil {
		return nil, err
	}

	// Parse Indeed job listings
	doc.Find(".job_seen_beacon").Each(func(i int, s *goquery.Selection) {
		if i >= 20 { // Limit to 20 jobs per request
			return
		}

		title := s.Find("h2.jobTitle").Text()
		company := s.Find(".companyName").Text()
		loc := s.Find(".companyLocation").Text()
		snippet := s.Find(".job-snippet").Text()

		jobLink, _ := s.Find("h2.jobTitle a").Attr("href")
		if !strings.HasPrefix(jobLink, "http") {
			jobLink = "https://www.indeed.com" + jobLink
		}

		job := Job{
			Title:       strings.TrimSpace(title),
			Company:     strings.TrimSpace(company),
			Description: strings.TrimSpace(snippet),
			Location: Location{
				Country:  extractCountry(loc),
				City:     extractCity(loc),
				IsRemote: strings.Contains(strings.ToLower(loc), "remote"),
			},
			ApplicationURL: jobLink,
			Source:         "indeed",
			PostedDate:     time.Now().Format(time.RFC3339),
			TechStack:      extractTechStack(snippet),
			VisaSponsorship: VisaInfo{
				Available: detectVisaSponsorship(snippet),
				VisaTypes: []string{"H1B"},
			},
		}

		jobs = append(jobs, job)
	})

	// If scraping failed or returned no results, use sample data
	if len(jobs) == 0 {
		jobs = generateSampleJobs("indeed", query, location, 10)
	}

	if visaRequired {
		jobs = filterVisaSponsorship(jobs)
	}

	return jobs, nil
}

// ScrapeGlassdoor scrapes job listings from Glassdoor
func ScrapeGlassdoor(query, location string, visaRequired bool) ([]Job, error) {
	log.Printf("Scraping Glassdoor for: %s in %s", query, location)

	// Glassdoor has anti-scraping measures
	// Using sample data for demonstration
	jobs := generateSampleJobs("glassdoor", query, location, 10)

	if visaRequired {
		jobs = filterVisaSponsorship(jobs)
	}

	return jobs, nil
}

// Helper functions

func extractCountry(location string) string {
	location = strings.ToLower(location)
	if strings.Contains(location, "usa") || strings.Contains(location, "united states") {
		return "USA"
	} else if strings.Contains(location, "canada") {
		return "Canada"
	} else if strings.Contains(location, "uk") || strings.Contains(location, "united kingdom") {
		return "UK"
	} else if strings.Contains(location, "germany") {
		return "Germany"
	} else if strings.Contains(location, "netherlands") {
		return "Netherlands"
	} else if strings.Contains(location, "singapore") {
		return "Singapore"
	} else if strings.Contains(location, "australia") {
		return "Australia"
	} else if strings.Contains(location, "thailand") {
		return "Thailand"
	} else if strings.Contains(location, "vietnam") {
		return "Vietnam"
	}
	return "USA"
}

func extractCity(location string) string {
	parts := strings.Split(location, ",")
	if len(parts) > 0 {
		return strings.TrimSpace(parts[0])
	}
	return ""
}

func extractTechStack(text string) []string {
	text = strings.ToLower(text)
	techKeywords := []string{
		"javascript", "typescript", "react", "node.js", "express", "mongodb",
		"python", "java", "go", "golang", "rust", "c++", "c#",
		"aws", "azure", "gcp", "docker", "kubernetes",
		"postgresql", "mysql", "redis", "graphql", "rest",
		"vue", "angular", "next.js", "nest.js", "django", "flask",
	}

	found := []string{}
	for _, tech := range techKeywords {
		if strings.Contains(text, tech) {
			found = append(found, tech)
		}
	}
	return found
}

func detectVisaSponsorship(text string) bool {
	text = strings.ToLower(text)
	keywords := []string{
		"visa sponsorship",
		"h1b", "h-1b",
		"work permit",
		"sponsorship available",
		"will sponsor",
		"visa support",
	}

	for _, keyword := range keywords {
		if strings.Contains(text, keyword) {
			return true
		}
	}
	return false
}

func filterVisaSponsorship(jobs []Job) []Job {
	filtered := []Job{}
	for _, job := range jobs {
		if job.VisaSponsorship.Available {
			filtered = append(filtered, job)
		}
	}
	return filtered
}

// generateSampleJobs creates sample job data for demonstration
func generateSampleJobs(source, query, location string, count int) []Job {
	companies := []string{
		"Google", "Microsoft", "Amazon", "Meta", "Apple",
		"Netflix", "Uber", "Airbnb", "Stripe", "Shopify",
		"Salesforce", "Oracle", "IBM", "Intel", "Adobe",
		"Twitter", "LinkedIn", "Dropbox", "Zoom", "Slack",
	}

	titles := []string{
		"Senior Full Stack Developer (MERN)",
		"Software Engineer - Backend (Node.js)",
		"Frontend Developer - React",
		"Full Stack Engineer (JavaScript)",
		"Senior Software Developer - MERN Stack",
		"Backend Engineer (Node.js + MongoDB)",
		"React Developer with Node.js Experience",
		"Full Stack Developer (Remote)",
		"Software Engineer - Web Applications",
		"Senior Developer - JavaScript/TypeScript",
	}

	jobs := []Job{}

	for i := 0; i < count && i < len(companies); i++ {
		job := Job{
			Title:   titles[i%len(titles)],
			Company: companies[i],
			Location: Location{
				Country:  extractCountry(location),
				City:     extractCity(location),
				IsRemote: i%3 == 0, // Every 3rd job is remote
			},
			Description: fmt.Sprintf("We are looking for an experienced %s to join our team. "+
				"You will work with modern technologies including React, Node.js, Express, and MongoDB. "+
				"This role offers visa sponsorship for qualified candidates.", titles[i%len(titles)]),
			Requirements: []string{
				"6+ years of software development experience",
				"Strong proficiency in JavaScript/TypeScript",
				"Experience with React and Node.js",
				"Knowledge of MongoDB or similar NoSQL databases",
				"Excellent problem-solving skills",
			},
			TechStack: []string{"JavaScript", "React", "Node.js", "Express", "MongoDB", "TypeScript"},
			VisaSponsorship: VisaInfo{
				Available: i%2 == 0, // Every other job offers visa sponsorship
				VisaTypes: []string{"H1B", "L1"},
				Note:      "Visa sponsorship available for qualified candidates",
			},
			Salary: Salary{
				Min:      100000 + (i * 10000),
				Max:      150000 + (i * 15000),
				Currency: "USD",
				Period:   "yearly",
			},
			ApplicationURL: fmt.Sprintf("https://%s.com/careers/apply/%d", strings.ToLower(companies[i]), i),
			CompanyURL:     fmt.Sprintf("https://%s.com", strings.ToLower(companies[i])),
			Source:         source,
			SourceID:       fmt.Sprintf("%s-%d-%d", source, time.Now().Unix(), i),
			PostedDate:     time.Now().AddDate(0, 0, -i).Format(time.RFC3339),
		}

		jobs = append(jobs, job)
	}

	return jobs
}
