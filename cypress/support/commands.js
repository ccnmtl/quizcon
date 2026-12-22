// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })
Cypress.Commands.add('login', (username, password) => {
    cy.clearCookies();
    cy.clearLocalStorage();
    cy.visit('/');

    cy.get('#guest-login').click();
    cy.get('#id_username').type(username).blur();
    cy.get('#id_password').type(password).blur();
    cy.get('#guest-login-submit').click({force: true});
});

// Violation logging adapted from
// https://github.com/jonoliver/cypress-axe-demo

const severityIndicators = {
    minor: '⚪️',
    moderate: '🟡',
    serious: '🟠',
    critical: '🔴',
};

function callback(violations) {
    violations.forEach(violation => {
        const nodes =
              Cypress.$(violation.nodes.map(node => node.target).join(','));

        Cypress.log({
            name: `${severityIndicators[violation.impact]} A11Y`,
            consoleProps: () => violation,
            $el: nodes,
            message: `[${violation.help}](${violation.helpUrl})`
        });
        violation.nodes.forEach(({ target }) => {
            Cypress.log({
                name: '🔧',
                consoleProps: () => violation,
                $el: Cypress.$(target.join(',')),
                message: target
            });
        });
    });
}

// Uses axe-core directly: cypress-axe does not support Cypress 16.
Cypress.Commands.add('checkPageA11y', () => {
    const options = {runOnly: {type: 'tag', values: ['wcag2a']}};

    cy.readFile('node_modules/axe-core/axe.min.js', {log: false})
        .then((source) => {
            cy.window({log: false})
                .then((win) => {
                    // Load axe into the application's window, not the spec's
                    win.eval(source);
                    return win.axe.run(win.document, options);
                })
                .then(({violations}) => {
                    callback(violations);

                    const summary = violations
                        .map(({id, help}) => `${id}: ${help}`)
                        .join('\n');
                    assert.equal(
                        violations.length, 0,
                        `accessibility violations\n${summary}\n`);
                });
        });
});
