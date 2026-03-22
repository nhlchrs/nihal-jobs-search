package main

import (
	"log"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"job-scraper/scraper"
)

type ScrapeRequest struct {
	Query            string   `json:"query" binding:"required"`
	Location         string   `json:"location"`
	VisaSponsorship  bool     `json:"visa_sponsorship"`
	Sources          []string `json:"sources"`
	MaxResults       int      `json:"max_results"`
}

type ScrapeResponse struct {
	Success bool          `json:"success"`
	Jobs    []scraper.Job `json:"jobs"`
	Count   int           `json:"count"`
	Error   string        `json:"error,omitempty"`
}

func main() {
	r := gin.Default()

	// CORS middleware
	r.Use(func(c *gin.Context) {
		c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}

		c.Next()
	})

	// Health check endpoint
	r.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"status":  "ok",
			"service": "go-scraper",
			"time":    time.Now().Unix(),
		})
	})

	// Main scraping endpoint
	r.POST("/api/scrape", handleScrape)

	// Specific source endpoints
	r.POST("/api/scrape/linkedin", handleLinkedInScrape)
	r.POST("/api/scrape/indeed", handleIndeedScrape)
	r.POST("/api/scrape/glassdoor", handleGlassdoorScrape)

	log.Println("Go Scraper Service starting on :8080")
	if err := r.Run(":8080"); err != nil {
		log.Fatal("Failed to start server:", err)
	}
}

func handleScrape(c *gin.Context) {
	var req ScrapeRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, ScrapeResponse{
			Success: false,
			Error:   err.Error(),
		})
		return
	}

	// Set defaults
	if req.MaxResults == 0 {
		req.MaxResults = 50
	}
	if len(req.Sources) == 0 {
		req.Sources = []string{"linkedin", "indeed", "glassdoor"}
	}

	log.Printf("Starting scrape: query=%s, location=%s, sources=%v", 
		req.Query, req.Location, req.Sources)

	allJobs := []scraper.Job{}

	// Scrape from each source
	for _, source := range req.Sources {
		var jobs []scraper.Job
		var err error

		switch source {
		case "linkedin":
			jobs, err = scraper.ScrapeLinkedIn(req.Query, req.Location, req.VisaSponsorship)
		case "indeed":
			jobs, err = scraper.ScrapeIndeed(req.Query, req.Location, req.VisaSponsorship)
		case "glassdoor":
			jobs, err = scraper.ScrapeGlassdoor(req.Query, req.Location, req.VisaSponsorship)
		}

		if err != nil {
			log.Printf("Error scraping %s: %v", source, err)
			continue
		}

		log.Printf("Scraped %d jobs from %s", len(jobs), source)
		allJobs = append(allJobs, jobs...)
	}

	// Limit results
	if len(allJobs) > req.MaxResults {
		allJobs = allJobs[:req.MaxResults]
	}

	c.JSON(http.StatusOK, ScrapeResponse{
		Success: true,
		Jobs:    allJobs,
		Count:   len(allJobs),
	})
}

func handleLinkedInScrape(c *gin.Context) {
	var req ScrapeRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, ScrapeResponse{
			Success: false,
			Error:   err.Error(),
		})
		return
	}

	jobs, err := scraper.ScrapeLinkedIn(req.Query, req.Location, req.VisaSponsorship)
	if err != nil {
		c.JSON(http.StatusInternalServerError, ScrapeResponse{
			Success: false,
			Error:   err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, ScrapeResponse{
		Success: true,
		Jobs:    jobs,
		Count:   len(jobs),
	})
}

func handleIndeedScrape(c *gin.Context) {
	var req ScrapeRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, ScrapeResponse{
			Success: false,
			Error:   err.Error(),
		})
		return
	}

	jobs, err := scraper.ScrapeIndeed(req.Query, req.Location, req.VisaSponsorship)
	if err != nil {
		c.JSON(http.StatusInternalServerError, ScrapeResponse{
			Success: false,
			Error:   err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, ScrapeResponse{
		Success: true,
		Jobs:    jobs,
		Count:   len(jobs),
	})
}

func handleGlassdoorScrape(c *gin.Context) {
	var req ScrapeRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, ScrapeResponse{
			Success: false,
			Error:   err.Error(),
		})
		return
	}

	jobs, err := scraper.ScrapeGlassdoor(req.Query, req.Location, req.VisaSponsorship)
	if err != nil {
		c.JSON(http.StatusInternalServerError, ScrapeResponse{
			Success: false,
			Error:   err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, ScrapeResponse{
		Success: true,
		Jobs:    jobs,
		Count:   len(jobs),
	})
}
