package com.HR_Management_System.HR;

import org.openqa.selenium.By;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.testng.Assert;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.Test;

public class AdminTest extends BaseTest {

    @BeforeMethod
    public void openAdmin() {
        driver.findElement(By.name("username")).sendKeys("Admin");
        driver.findElement(By.name("password")).sendKeys("admin123");
        driver.findElement(By.cssSelector("button[type='submit']")).click();
        wait.until(ExpectedConditions.visibilityOfElementLocated(By.cssSelector("#page-content h1")));

        driver.findElement(By.cssSelector("a[data-route='admin']")).click();
        wait.until(ExpectedConditions.textToBePresentInElementLocated(By.cssSelector("#page-content h1"), "Admin"));
    }

    @Test
    public void userListTest() {

        int rows = driver.findElements(By.cssSelector("#admin-rows tr")).size();

        Assert.assertEquals(rows, 3, "Expected 3 users");

        System.out.println("User List Verified");
    }

    @Test
    public void addUserTest() {

        driver.findElement(By.id("add-user")).click();
        driver.findElement(By.id("user-username")).sendKeys("qa.tester");
        driver.findElement(By.id("user-password")).sendKeys("secret123");
        driver.findElement(By.id("user-password-confirm")).sendKeys("secret123");
        driver.findElement(By.id("modal-save")).click();

        wait.until(ExpectedConditions.textToBePresentInElementLocated(By.id("toast-root"), "User qa.tester created"));

        int rows = driver.findElements(By.cssSelector("#admin-rows tr")).size();

        Assert.assertEquals(rows, 4, "New user not added");

        System.out.println("Add User Verified");
    }

    @Test
    public void duplicateUsernameTest() {

        driver.findElement(By.id("add-user")).click();
        driver.findElement(By.id("user-username")).sendKeys("Admin");
        driver.findElement(By.id("user-password")).sendKeys("secret123");
        driver.findElement(By.id("user-password-confirm")).sendKeys("secret123");
        driver.findElement(By.id("modal-save")).click();

        wait.until(ExpectedConditions.textToBePresentInElementLocated(By.id("modal-error"), "That username is already taken."));

        System.out.println("Duplicate Username Verified");
    }

    @Test
    public void disableUserTest() {

        driver.findElement(By.cssSelector("button[data-action='toggle'][data-user='john.smith']")).click();

        wait.until(ExpectedConditions.textToBePresentInElementLocated(By.id("toast-root"), "john.smith disabled"));

        System.out.println("Disable User Verified");
    }

    @Test
    public void passwordMismatchTest() {

        driver.findElement(By.id("add-user")).click();
        driver.findElement(By.id("user-username")).sendKeys("mismatch.user");
        driver.findElement(By.id("user-password")).sendKeys("secret123");
        driver.findElement(By.id("user-password-confirm")).sendKeys("different456");
        driver.findElement(By.id("modal-save")).click();

        wait.until(ExpectedConditions.textToBePresentInElementLocated(By.id("modal-error"), "do not match"));

        System.out.println("Password Mismatch Verified");
    }
}