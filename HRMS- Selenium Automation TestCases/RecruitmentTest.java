package com.HR_Management_System.HR;

import org.openqa.selenium.By;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.testng.Assert;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.Test;

public class RecruitmentTest extends BaseTest {

    @BeforeMethod
    public void openRecruitment() {
        driver.findElement(By.name("username")).sendKeys("Admin");
        driver.findElement(By.name("password")).sendKeys("admin123");
        driver.findElement(By.cssSelector("button[type='submit']")).click();
        wait.until(ExpectedConditions.visibilityOfElementLocated(By.cssSelector("#page-content h1")));

        driver.findElement(By.cssSelector("a[data-route='recruitment']")).click();
        wait.until(ExpectedConditions.textToBePresentInElementLocated(By.cssSelector("#page-content h1"), "Recruitment"));
    }

    @Test
    public void candidateListTest() {

        int rows = driver.findElements(By.cssSelector("#candidate-rows tr")).size();

        Assert.assertEquals(rows, 4, "Expected 4 candidates");

        System.out.println("Candidate List Verified");
    }

    @Test
    public void addCandidateTest() {

        driver.findElement(By.id("add-candidate")).click();
        driver.findElement(By.id("candidate-name")).sendKeys("Sam Rivera");
        driver.findElement(By.id("candidate-email")).sendKeys("sam.rivera@mail.test");
        driver.findElement(By.id("modal-save")).click();

        wait.until(ExpectedConditions.textToBePresentInElementLocated(By.id("toast-root"), "Sam Rivera added"));

        int rows = driver.findElements(By.cssSelector("#candidate-rows tr")).size();

        Assert.assertEquals(rows, 5, "New candidate not added");

        System.out.println("Add Candidate Verified");
    }

    @Test
    public void moveCandidateTest() {

        driver.findElement(By.cssSelector("button[data-action='advance'][data-id='RC-3003']")).click();

        wait.until(ExpectedConditions.textToBePresentInElementLocated(By.id("toast-root"), "Nina Patel moved to Shortlisted"));

        System.out.println("Move Candidate Verified");
    }

    @Test
    public void addVacancyTest() {

        driver.findElement(By.id("tab-vacancies")).click();
        driver.findElement(By.id("add-vacancy")).click();
        driver.findElement(By.id("vacancy-title")).sendKeys("Data Analyst");
        driver.findElement(By.id("modal-save")).click();

        wait.until(ExpectedConditions.textToBePresentInElementLocated(By.id("toast-root"), "Data Analyst vacancy created"));

        int rows = driver.findElements(By.cssSelector("#vacancy-rows tr")).size();

        Assert.assertEquals(rows, 4, "New vacancy not added");

        System.out.println("Add Vacancy Verified");
    }
}