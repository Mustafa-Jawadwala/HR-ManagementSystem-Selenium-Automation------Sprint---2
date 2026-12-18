package com.HR_Management_System.HR;

import org.openqa.selenium.By;
import org.openqa.selenium.JavascriptExecutor;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.testng.Assert;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.Test;

public class LeaveTest extends BaseTest {

    @BeforeMethod
    public void openLeave() {
        driver.findElement(By.name("username")).sendKeys("Admin");
        driver.findElement(By.name("password")).sendKeys("admin123");
        driver.findElement(By.cssSelector("button[type='submit']")).click();
        wait.until(ExpectedConditions.visibilityOfElementLocated(By.cssSelector("#page-content h1")));

        driver.findElement(By.cssSelector("a[data-route='leave']")).click();
        wait.until(ExpectedConditions.textToBePresentInElementLocated(By.cssSelector("#page-content h1"), "Leave"));
    }

    @Test
    public void leaveListTest() {

        int rows = driver.findElements(By.cssSelector("#leave-rows tr")).size();

        Assert.assertEquals(rows, 5, "Expected 5 leave requests");

        System.out.println("Leave List Verified");
    }

    @Test
    public void applyLeaveTest() {

        driver.findElement(By.id("apply-leave")).click();

        // date fields are filled with JavaScript (1 March 2027 is a Monday, so 5 working days)
        ((JavascriptExecutor) driver).executeScript("document.getElementById('leave-from').value = '2027-03-01';");
        ((JavascriptExecutor) driver).executeScript("document.getElementById('leave-to').value = '2027-03-05';");

        driver.findElement(By.id("modal-save")).click();

        wait.until(ExpectedConditions.textToBePresentInElementLocated(By.id("toast-root"), "submitted"));

        int rows = driver.findElements(By.cssSelector("#leave-rows tr")).size();

        Assert.assertEquals(rows, 6, "New leave request not added");

        System.out.println("Apply Leave Verified");
    }

    @Test
    public void approveLeaveTest() {

        driver.findElement(By.cssSelector("button[data-leave='Approved'][data-id='LV-2004']")).click();

        wait.until(ExpectedConditions.textToBePresentInElementLocated(By.id("toast-root"), "Leave LV-2004 approved"));

        System.out.println("Approve Leave Verified");
    }

    @Test
    public void rejectLeaveTest() {

        driver.findElement(By.cssSelector("button[data-leave='Rejected'][data-id='LV-2004']")).click();

        wait.until(ExpectedConditions.textToBePresentInElementLocated(By.id("toast-root"), "Leave LV-2004 rejected"));

        System.out.println("Reject Leave Verified");
    }

    @Test
    public void cancelLeaveTest() {

        driver.findElement(By.cssSelector("button[data-cancel='LV-2001']")).click();

        wait.until(ExpectedConditions.textToBePresentInElementLocated(By.id("toast-root"), "Leave LV-2001 cancelled"));

        System.out.println("Cancel Leave Verified");
    }

    @Test
    public void exceedBalanceTest() {

        driver.findElement(By.id("apply-leave")).click();
        ((JavascriptExecutor) driver).executeScript("document.getElementById('leave-from').value = '2027-03-01';");
        ((JavascriptExecutor) driver).executeScript("document.getElementById('leave-to').value = '2027-04-30';");
        driver.findElement(By.id("modal-save")).click();

        wait.until(ExpectedConditions.textToBePresentInElementLocated(By.id("modal-error"), "Insufficient"));

        System.out.println("Balance Check Verified");
    }

    @Test
    public void overlappingLeaveTest() {

        for (int i = 0; i < 2; i++) {
            driver.findElement(By.id("apply-leave")).click();
            ((JavascriptExecutor) driver).executeScript("document.getElementById('leave-from').value = '2027-03-01';");
            ((JavascriptExecutor) driver).executeScript("document.getElementById('leave-to').value = '2027-03-02';");
            driver.findElement(By.id("modal-save")).click();
            if (i == 0) {
                wait.until(ExpectedConditions.textToBePresentInElementLocated(By.id("toast-root"), "submitted"));
                wait.until(ExpectedConditions.invisibilityOfElementLocated(By.id("modal-save")));
            }
        }

        wait.until(ExpectedConditions.textToBePresentInElementLocated(By.id("modal-error"), "overlapping"));

        System.out.println("Overlap Check Verified");
    }
}