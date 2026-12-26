// Copyright 2026 The Oppia Authors. All Rights Reserved.
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//      http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS-IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

/**
 * @fileoverview Super Admin users utility file.
 */

import {expect, Page} from '@playwright/test';
import {LoggedInUser} from './logged-in-user';
import testConstants from '../common/test-constants';
import {showMessage} from '../common/show-message';

const adminPageRolesTab = testConstants.URLs.AdminPageRolesTab;
const adminPageActivitiesTab = testConstants.URLs.AdminPageActivitiesTab;
const generateBlogPostButton = '.e2e-test-generate-blog-post';
const actionStatusMessageSelector = '.e2e-test-status-message';
const adminPageMiscTab = testConstants.URLs.AdminPageMiscTab;

const reloadExplorationRowSelector = '.e2e-test-reload-exploration-row';
const reloadExplorationTitleSelector = '.e2e-test-reload-exploration-title';
const reloadExplorationButtonSelector = '.e2e-test-reload-exploration-button';
const reloadCollectionRowSelector = '.e2e-test-reload-collection-row';
const reloadCollectionTitleSelector = '.e2e-test-reload-collection-title';
const reloadCollectionButtonSelector = '.e2e-test-reload-collection-button';
const dummyExplorationsToGenerateSelector =
  '#label-target-explorations-to-generate';
const dummyExplorationsToPublishSelector =
  '#label-target-explorations-to-publish';
const generateExplorationsButtonSelector =
  'button.oppia-generate-exploration-text';
const loadDummyNewStructuresDataSelector =
  '.load-dummy-new-structures-data-button';
const dummyMathClassroomsToGenerateSelector =
  '#label-target-number-of-classrooms-to-generate';
const generateDummyMathClassroomSelector = '.load-dummy-math-classroom';
const productionModeActivitiesTabSelector =
  'oppia-admin-prod-mode-activities-tab';
const topicsAndSkillsDashboardUrl = testConstants.URLs.TopicAndSkillsDashboard;
const topicsTabSelector = 'a.e2e-test-topics-tab';
const skillsTabSelector = 'a.e2e-test-skills-tab';
const desktopTopicNameSelector = 'a.e2e-test-topic-name';
const mobileTopicNameSelector = 'div.e2e-test-mobile-topic-name a';
const desktopSkillNameSelector = '.e2e-test-skill-description';
const mobileSkillNameSelector = 'span.e2e-test-mobile-skill-name';
const creatorDashboardUrl = testConstants.URLs.CreatorDashboard;
const explorationSummaryTileTitleSelector = '.e2e-test-exp-summary-tile-title';

const topicManagerRole = testConstants.Roles.TOPIC_MANAGER;

// Skills and Topics.
const addTopicButton = '.e2e-test-add-topic-button';

const assignedTopicSelector = '.e2e-test-assigned-topic';

const addLanguageButtonSelector = '.e2e-test-language-selector-add-button';
const selectedLanguageSelector = '.e2e-test-selected-language';
const languageSelectorBodySelector = '.e2e-test-language-selector-modal-body';
const languageSelectorCloseButtonSelector =
  '.e2e-test-language-selector-close-button';

const roleEditorInputField = 'input.e2e-test-username-for-role-editor';
const roleEditorButtonSelector = 'button.e2e-test-role-edit-button';
const addRoleButton = 'button.oppia-add-role-button';
const rolesSelectDropdown = 'div.mat-select-trigger';
const selectTopicForAssignmentSelector = '.e2e-test-select-topic';

const justifyContentDiv = 'div.justify-content-between';
const userRoleDescriptionSelector = '.oppia-user-role-description';

const saveAutogenerationToggleButtonSelector =
  '.e2e-test-save-autogeneration-toggle-button';
const enableAutogenerationToggleSelector =
  '.e2e-test-cloud-service-autogeneration-toggle';

export class SuperAdmin extends LoggedInUser {
  /**
   * The function to assign a role to a user.
   * @param {string} username - The username of the user to assign the role to.
   * @param {string} role - The role to assign to the user.
   * @param {string | string[]} args - The arguments to pass to the role
   *     assignment function. For Topic Manager, it should be the topic
   *     name. For Translation Coordinator, it should be the array of
   *     language code.
   */
  async assignRoleToUser(
    username: string,
    role: string,
    args?: string | string[]
  ): Promise<void> {
    await this.goto(adminPageRolesTab);
    await this.typeInInputField(roleEditorInputField, username);
    await this.clickOnElementWithSelector(roleEditorButtonSelector);
    await this.clickOnElementWithSelector(addRoleButton);
    await this.clickOnElementWithSelector(rolesSelectDropdown);
    const allRoleElements = await this.page.$$('.mat-option-text');
    for (let i = 0; i < allRoleElements.length; i++) {
      const roleText = await this.page.evaluate(
        (element: SVGElement | HTMLElement) =>
          (element as HTMLElement).innerText,
        allRoleElements[i]
      );
      if (roleText.toLowerCase() === role) {
        await allRoleElements[i].evaluate(element =>
          (element as HTMLElement).click()
        );
        await this.waitForStaticAssetsToLoad();
        if (role === topicManagerRole) {
          if (typeof args !== 'string') {
            throw new Error('Expected additional argument to be string.');
          }
          const topicName = args as string;
          await this.selectTopicForTopicManagerRole(topicName as string);
        }
        if (role === testConstants.Roles.TRANSLATION_COORDINATOR) {
          for (const language of args as string[]) {
            await this.selectLanguageForTranslationCoordinatorRole(language);
          }

          await this.clickOnElementWithSelector(
            languageSelectorCloseButtonSelector
          );
          await this.expectElementToBeVisible(
            languageSelectorCloseButtonSelector,
            false
          );
        }
        return;
      }
    }
    throw new Error(`Role ${role} does not exists.`);
  }

  /**
   * The function expects the user to have the given role.
   * @param {string} username - The username of the user to check the role for.
   * @param {string} role - The role to check.
   */
  async expectUserToHaveRole(username: string, role: string): Promise<void> {
    const currentPageUrl = this.page.url();
    await this.goto(adminPageRolesTab);
    await this.typeInInputField(roleEditorInputField, username);
    await this.clickOnElementWithSelector(roleEditorButtonSelector);
    await this.expectElementToBeVisible(justifyContentDiv);
    const userRoleElements = await this.page.$$(userRoleDescriptionSelector);
    for (let i = 0; i < userRoleElements.length; i++) {
      const roleText = await this.page.evaluate(
        (element: SVGElement | HTMLElement) =>
          (element as HTMLElement).innerText,
        userRoleElements[i]
      );
      if (roleText.toLowerCase() === role) {
        showMessage(`User ${username} has the ${role} role!`);
        await this.goto(currentPageUrl);
        return;
      }
    }
    throw new Error(`User does not have the "${role}" role!`);
  }

  /**
   * Navigates to the Admin Page Misc Tab.
   */
  async navigateToAdminPageMiscTab(): Promise<void> {
    await this.goto(adminPageMiscTab);
  }

  /**
   * Enables text-to-speech synthesis for Oppia voiceovers using a cloud
   * service.
   */
  async enableTextToSpeechSynthesisUsingCloudService(): Promise<void> {
    await this.navigateToAdminPageMiscTab();
    await this.scrollToBottomOfPage();
    await this.expectElementToBeVisible(enableAutogenerationToggleSelector);
    await this.expectElementToBeVisible(saveAutogenerationToggleButtonSelector);
    if (this.isViewportAtMobileWidth()) {
      // On mobile, the Azure controls card intercepts pointer events, so
      // click the toggle's checkbox input and the save button via the DOM.
      await this.page
        .locator(`${enableAutogenerationToggleSelector} input`)
        .evaluate(element => (element as HTMLElement).click());
      await this.page
        .locator(saveAutogenerationToggleButtonSelector)
        .evaluate(element => (element as HTMLElement).click());
    } else {
      await this.clickOnElementWithSelector(enableAutogenerationToggleSelector);
      await this.clickOnElementWithSelector(
        saveAutogenerationToggleButtonSelector
      );
    }
  }

  /**
   * Selects a topic for the Topic Manager role.
   * @param {string} topicName - The name of the topic to select.
   */
  private async selectTopicForTopicManagerRole(
    topicName: string
  ): Promise<void> {
    await this.expectElementToBeVisible(selectTopicForAssignmentSelector);
    const selectElement = await this.page.$(selectTopicForAssignmentSelector);
    if (!selectElement) {
      throw new Error('Select element not found');
    }

    await this.expectElementToBeAttachedInDOM('.e2e-test-select-topic option');
    const optionElements = await selectElement.$$('option');
    if (!optionElements.length) {
      throw new Error('No options found in the select element');
    }

    for (const optionElement of optionElements) {
      const optionText = await this.page.evaluate(
        el => el.textContent,
        optionElement
      );
      if (!optionText) {
        throw new Error('Option text not found');
      }

      if (optionText.trim() === topicName) {
        const optionValue = await this.page.evaluate(
          el => el.value,
          optionElement
        );
        if (!optionValue) {
          throw new Error('Option value not found');
        }

        await this.select(selectTopicForAssignmentSelector, optionValue);
        await this.expectElementToBeVisible(addTopicButton);
        const button = await this.page.$(addTopicButton);
        if (!button) {
          throw new Error('Button not found');
        }
        await this.clickOnElement(button);

        await this.page.waitForFunction(
          ({selector, topic}: {selector: string; topic: string}) => {
            const assignedTopicElements = document.querySelectorAll(selector);
            for (const element of Array.from(assignedTopicElements)) {
              if (element.textContent === topic) {
                return true;
              }
            }
            return false;
          },
          {selector: assignedTopicSelector, topic: topicName}
        );
        return;
      }
    }

    throw new Error(`Topic "${topicName}" not found in the options`);
  }

  /**
   * Selects a language for the translation coordinator role.
   * Waits for the language selector to be ready before selecting to avoid
   * a race condition where the page resets the select value to the first
   * option after selection. After clicking 'Add Language', waits for the
   * selected languages list to reflect the newly added language.
   * @param {string} language - The language to select for the translation coordinator role.
   */
  private async selectLanguageForTranslationCoordinatorRole(
    language: string
  ): Promise<void> {
    const visible = await this.isElementVisible(
      selectedLanguageSelector,
      true,
      5000
    );
    const initalNumberOfLanguages = !visible
      ? 0
      : (await this.page.$$(selectedLanguageSelector)).length;
    const selectElementSelector = `${languageSelectorBodySelector} select`;

    // Page updates select value to the first option by default.
    // If we don't wait for the page to update the value, we end up in race
    // condition where the page updates the value to the first option after
    // we select the language.
    await this.page.waitForFunction((selector: string) => {
      const element = document.querySelector(selector);
      return element && (element as HTMLSelectElement).value;
    }, selectElementSelector);
    await this.select(selectElementSelector, language);

    await this.clickOnElementWithSelector(addLanguageButtonSelector);

    await this.page.waitForFunction(
      ({
        selector,
        numberOfLanguages,
      }: {
        selector: string;
        numberOfLanguages: number;
      }) => {
        const elements = document.querySelectorAll(selector);
        return elements.length === numberOfLanguages;
      },
      {
        selector: selectedLanguageSelector,
        numberOfLanguages: initalNumberOfLanguages + 1,
      }
    );
  }

  /**
   * Navigates to the admin page activities tab.
   */
  async navigateToAdminPageActivitiesTab(): Promise<void> {
    await this.goto(adminPageActivitiesTab);
    await this.waitForPageToFullyLoad();
  }

  /**
   * Expects action status message to contain the given text.
   * @param {string} statusMessage - The expected status message.
   */
  async expectActionStatusMessageToBe(statusMessage: string): Promise<void> {
    await this.expectElementToBeVisible(actionStatusMessageSelector);
    await this.expectTextContentToContain(
      actionStatusMessageSelector,
      statusMessage
    );
  }

  /**
   * Reloads a demo exploration from the activities tab.
   * @param {string} explorationName - The demo exploration name.
   */
  async reloadExploration(explorationName: string): Promise<void> {
    await this.navigateToAdminPageActivitiesTab();
    const row = this.page.locator(reloadExplorationRowSelector).filter({
      has: this.page
        .locator(reloadExplorationTitleSelector)
        .getByText(explorationName, {exact: true}),
    });
    await expect(row).toHaveCount(1);
    const responsePromise = this.page.waitForResponse(
      response =>
        response.url().includes('/adminhandler') &&
        response.request().method() === 'POST' &&
        response.status() === 200
    );
    await row.locator(reloadExplorationButtonSelector).click();
    await responsePromise;
    await this.expectActionStatusMessageToBe('Data reloaded successfully.');
  }

  /**
   * Reloads a demo collection from the activities tab.
   * @param {string} collectionName - The demo collection name.
   */
  async reloadCollection(collectionName: string): Promise<void> {
    await this.navigateToAdminPageActivitiesTab();
    const row = this.page.locator(reloadCollectionRowSelector).filter({
      has: this.page
        .locator(reloadCollectionTitleSelector)
        .getByText(collectionName, {exact: true}),
    });
    await expect(row).toHaveCount(1);
    const responsePromise = this.page.waitForResponse(
      response =>
        response.url().includes('/adminhandler') &&
        response.request().method() === 'POST' &&
        response.status() === 200
    );
    await row.locator(reloadCollectionButtonSelector).click();
    await responsePromise;
    await this.expectActionStatusMessageToBe('Data reloaded successfully.');
  }

  /**
   * Generates and publishes dummy explorations.
   * @param {number} numToGenerate - Number of explorations to generate.
   * @param {number} numToPublish - Number of generated explorations to publish.
   */
  async generateAndPublishDummyExplorations(
    numToGenerate: number,
    numToPublish: number
  ): Promise<void> {
    await this.navigateToAdminPageActivitiesTab();
    await this.page
      .locator(dummyExplorationsToGenerateSelector)
      .fill(numToGenerate.toString());
    await this.page
      .locator(dummyExplorationsToPublishSelector)
      .fill(numToPublish.toString());
    const card = this.page
      .locator('mat-card')
      .filter({hasText: 'Generate dummy explorations'});
    const responsePromise = this.page.waitForResponse(
      response =>
        response.url().includes('/adminhandler') &&
        response.request().method() === 'POST' &&
        response.status() === 200
    );
    await card.locator(generateExplorationsButtonSelector).click();
    await responsePromise;
    await this.expectActionStatusMessageToBe(
      'Dummy explorations generated successfully.'
    );
  }

  /**
   * Loads dummy new structures data.
   */
  async loadDummyNewStructuresData(): Promise<void> {
    await this.navigateToAdminPageActivitiesTab();
    const responsePromise = this.page.waitForResponse(
      response =>
        response.url().includes('/adminhandler') &&
        response.request().method() === 'POST' &&
        response.status() === 200
    );
    await this.clickOnElementWithSelector(loadDummyNewStructuresDataSelector);
    await responsePromise;
    await this.expectActionStatusMessageToBe(
      'Dummy new structures data generated successfully.'
    );
  }

  /**
   * Generates a dummy skill and questions.
   */
  async generateDummySkill(): Promise<void> {
    await this.navigateToAdminPageActivitiesTab();
    const card = this.page
      .locator('mat-card')
      .filter({hasText: 'Generate dummy skill with questions'});
    const responsePromise = this.page.waitForResponse(
      response =>
        response.url().includes('/adminhandler') &&
        response.request().method() === 'POST' &&
        response.status() === 200
    );
    await card
      .getByRole('button', {name: 'Generate Data', exact: true})
      .click();
    await responsePromise;
    await this.expectActionStatusMessageToBe(
      'Dummy new skill and questions generated successfully.'
    );
  }

  /**
   * Generates one dummy math classroom.
   */
  async generateDummyMathClassroom(): Promise<void> {
    await this.navigateToAdminPageActivitiesTab();
    await this.page.locator(dummyMathClassroomsToGenerateSelector).fill('1');
    const responsePromise = this.page.waitForResponse(
      response =>
        response.url().includes('/adminhandler') &&
        response.request().method() === 'POST' &&
        response.status() === 200
    );
    await this.clickOnElementWithSelector(generateDummyMathClassroomSelector);
    await responsePromise;
    await this.expectActionStatusMessageToBe(
      'Dummy new classroom generated successfully.'
    );
  }

  /**
   * Checks that a topic is listed on the Topics and Skills Dashboard.
   * @param {string} topicName - The expected topic name.
   */
  async expectTopicInTopicsAndSkillsDashboard(
    topicName: string
  ): Promise<void> {
    await this.goto(topicsAndSkillsDashboardUrl);
    await this.clickOnElementWithSelector(topicsTabSelector);
    const topicNameSelector = this.isViewportAtMobileWidth()
      ? mobileTopicNameSelector
      : desktopTopicNameSelector;
    await expect(
      this.page.locator(topicNameSelector).filter({hasText: topicName}).first()
    ).toBeVisible();
  }

  /**
   * Checks that a skill is listed on the Topics and Skills Dashboard.
   * @param {string} skillName - The expected skill name.
   */
  async expectSkillInTopicsAndSkillsDashboard(
    skillName: string
  ): Promise<void> {
    await this.goto(topicsAndSkillsDashboardUrl);
    await this.clickOnElementWithSelector(skillsTabSelector);
    const skillNameSelector = this.isViewportAtMobileWidth()
      ? mobileSkillNameSelector
      : desktopSkillNameSelector;
    await expect(
      this.page.locator(skillNameSelector).filter({hasText: skillName}).first()
    ).toBeVisible();
  }

  /**
   * Checks the total number of explorations on the creator dashboard.
   * @param {number} number - The expected exploration count.
   */
  async expectNumberOfExplorationsInCreatorDashboardPageToBe(
    number: number
  ): Promise<void> {
    await expect
      .poll(async () =>
        this.page.locator(explorationSummaryTileTitleSelector).count()
      )
      .toBe(number);
  }

  /**
   * Navigates to the creator dashboard.
   */
  async navigateToCreatorDashboardInSuperAdminPage(): Promise<void> {
    await this.goto(creatorDashboardUrl);
  }

  /**
   * Checks that dummy-data controls are unavailable in production mode.
   */
  async expectActivitiesTabToBeUnavailable(): Promise<void> {
    await this.expectTextContentToContain(
      productionModeActivitiesTabSelector,
      "The 'Activities' tab is not available in the production environment."
    );
  }

  /**
   * Generates a single dummy blog post from the admin activities tab.
   */
  async generateDummyBlogPost(): Promise<void> {
    await this.expectElementToBeVisible(generateBlogPostButton);
    const responsePromise = this.page.waitForResponse(
      response =>
        response.url().includes('/adminhandler') &&
        response.request().method() === 'POST' &&
        response.status() === 200
    );
    await this.clickOnElementWithSelector(generateBlogPostButton);
    await responsePromise;
    await this.expectActionStatusMessageToBe(
      'Dummy Blog Post generated successfully.'
    );
  }

  /**
   * Generates N dummy blog posts from the admin activities tab.
   * @param {number} numBlogs - The number of blog posts to generate.
   */
  async generateDummyBlogPosts(numBlogs: number): Promise<void> {
    await this.navigateToAdminPageActivitiesTab();
    for (let i = 0; i < numBlogs; i++) {
      await this.generateDummyBlogPost();
    }
  }
}

export const SuperAdminFactory = (page: Page): SuperAdmin => {
  return new SuperAdmin(page);
};
