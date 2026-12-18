package com.HR_Management_System.HR;

import org.openqa.selenium.By;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.testng.Assert;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.Test;

public class DashboardTest extends BaseTest {

    @BeforeMethod
    public void login() {
        driver.findElement(By.name("username")).sendKeys("Admin");
        driver.findElement(By.name("password")).sendKeys("admin123");
        driver.findElement(By.cssSelector("button[type='submit']")).click();
        wait.until(ExpectedConditions.visibilityOfElementLocated(By.cssSelector("#page-content h1")));
    }

    @Test
    public void dashboardHeadingTest() {

        String heading = driver.findElement(By.cssSelector("#page-content h1")).getText();

        Assert.assertEquals(heading, "Dashboard", "Dashboard heading not displayed");

        System.out.println("Dashboard Heading Verified");
    }

    @Test
    public void statCardsTest() {

        int cards = driver.findElements(By.cssSelector(".stats-grid .stat-card")).size();

        Assert.assertEquals(cards, 4, "Dashboard should show 4 cards");

        String totalEmployees = wait
                .ignoring(org.openqa.selenium.StaleElementReferenceException.class)
                .until(d -> d.findElement(By.cssSelector(".stat-number")).getText());

        Assert.assertEquals(totalEmployees, "8", "Total employees should be 8");

        System.out.println("Stat Cards Verified");
    }

    @Test
    public void menuNavigationTest() {

        driver.findElement(By.cssSelector("a[data-route='pim']")).click();
        wait.until(ExpectedConditions.textToBePresentInElementLocated(By.cssSelector("#page-content h1"), "PIM"));

        driver.findElement(By.cssSelector("a[data-route='leave']")).click();
        wait.until(ExpectedConditions.textToBePresentInElementLocated(By.cssSelector("#page-content h1"), "Leave"));

        driver.findElement(By.cssSelector("a[data-route='admin']")).click();
        wait.until(ExpectedConditions.textToBePresentInElementLocated(By.cssSelector("#page-content h1"), "Admin"));

        driver.findElement(By.cssSelector("a[data-route='recruitment']")).click();
        wait.until(ExpectedConditions.textToBePresentInElementLocated(By.cssSelector("#page-content h1"), "Recruitment"));

        System.out.println("Menu Navigation Verified");
    }
}