package et.gov.police.dto;

public class CaseRequest {
    private String title;
    private String caseType;
    private String description;
    private String investigationNotes;
    private String priority;
    private Long assignedDetectiveId;
    private String location;
    private String incidentDate;   // accept "yyyy-MM-dd" or "yyyy-MM-ddTHH:mm:ss"
    private Long crimeReportId;
    private Long missingPersonId;

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getCaseType() { return caseType; }
    public void setCaseType(String caseType) { this.caseType = caseType; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getInvestigationNotes() { return investigationNotes; }
    public void setInvestigationNotes(String investigationNotes) { this.investigationNotes = investigationNotes; }

    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }

    public Long getAssignedDetectiveId() { return assignedDetectiveId; }
    public void setAssignedDetectiveId(Long assignedDetectiveId) { this.assignedDetectiveId = assignedDetectiveId; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    /** Accepts an ISO date or date-time string from the request body. */
    public String getIncidentDate() { return incidentDate; }
    public void setIncidentDate(String incidentDate) { this.incidentDate = incidentDate; }

    public Long getCrimeReportId() { return crimeReportId; }
    public void setCrimeReportId(Long crimeReportId) { this.crimeReportId = crimeReportId; }

    public Long getMissingPersonId() { return missingPersonId; }
    public void setMissingPersonId(Long missingPersonId) { this.missingPersonId = missingPersonId; }
}
