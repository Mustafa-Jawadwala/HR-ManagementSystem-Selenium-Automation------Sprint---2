package com.HR_Management_System.HR;

import org.openqa.selenium.By;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.testng.Assert;
import org.testng.annotations.Test;

public class LoginTest extends BaseTest {

    @Test
    public void validLoginTest() {

        driver.findElement(By.name("username")).sendKeys("Admin");
        driver.findElement(By.name("password")).sendKeys("admin123");
        driver.findElement(By.cssSelector("button[type='submit']")).click();

        String actualURL = wait.until(driver -> driver.getCurrentUrl());

        Assert.assertTrue(actualURL.contains("dashboard"),
                "Login failed - Dashboard not displayed");

        System.out.println("Valid Login Verified");
    }

    @Test
    public void invalidLoginTest() {

        driver.findElement(By.name("username")).sendKeys("Admin");
        driver.findElement(By.name("password")).sendKeys("wrongpassword");
        driver.findElement(By.cssSelector("button[type='submit']")).click();

        wait.until(ExpectedConditions.textToBePresentInElementLocated(By.id("login-error"), "Invalid credentials"));

        System.out.println("Invalid Login Verified");
    }

    @Test
    public void disabledUserTest() {

        driver.findElement(By.name("username")).sendKeys("sara.taylor");
        driver.findElement(By.name("password")).sendKeys("sara123");
        driver.findElement(By.cssSelector("button[type='submit']")).click();

        wait.until(ExpectedConditions.textToBePresentInElementLocated(By.id("login-error"), "disabled"));

        System.out.println("Disabled User Verified");
    }

    @Test
    public void logoutTest() {

        driver.findElement(By.name("username")).sendKeys("Admin");
        driver.findElement(By.name("password")).sendKeys("admin123");
        driver.findElement(By.cssSelector("button[type='submit']")).click();
        wait.until(ExpectedConditions.visibilityOfElementLocated(By.cssSelector("#page-content h1")));

        driver.findElement(By.id("sidebar-logout")).click();

        Assert.assertTrue(driver.findElement(By.id("login-form")).isDisplayed(),
                "Logout failed - Login page not displayed");

        System.out.println("Logout Verified");
    }

    @Test
    public void employeeMenuTest() {

        driver.findElement(By.name("username")).sendKeys("john.smith");
        driver.findElement(By.name("password")).sendKeys("john123");
        driver.findElement(By.cssSelector("button[type='submit']")).click();
        wait.until(ExpectedConditions.visibilityOfElementLocated(By.cssSelector("#page-content h1")));

        boolean adminMenu = driver.findElement(By.cssSelector("a[data-route='admin']")).isDisplayed();

        Assert.assertFalse(adminMenu, "Employee should not see the Admin menu");

        System.out.println("Employee Menu Verified");
    }
}