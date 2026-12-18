/**
 * Tier 1 Feature: Admin Deletion & Session Verification
 * Validates authenticated DELETE handlers across /api/quotes, /api/designs,
 * /api/enquiries, and /api/products, plus delete UI & confirmation modal in /admin.
 */

import fs from "node:fs";
import path from "node:path";
import { assert } from "../harness/assertions.mjs";
import { checkRouteFileExists, checkRouteExport } from "../harness/route_checker.mjs";
import { inspectFile } from "../harness/dom_inspector.mjs";

const ROOT = process.cwd();
const ADMIN_PAGE = path.join(ROOT, "src", "app", "admin", "page.tsx");
const ADMIN_AUTH_HELPER = path.join(ROOT, "src", "lib", "admin-auth.ts");
const DESIGNS_API = path.join(ROOT, "src", "app", "api", "designs", "route.ts");
const PRODUCTS_API = path.join(ROOT, "src", "app", "api", "products", "route.ts");

export default async function (t) {
  await t.test("Admin Delete 1: /admin route exists and exports default component", () => {
    const fileStatus = checkRouteFileExists("/admin");
    assert(fileStatus.exists, `/admin page must exist at ${fileStatus.filePath}`);

    const exportStatus = checkRouteExport("/admin", "default");
    assert(exportStatus.valid, `/admin must export default component: ${exportStatus.reason}`);
  });

  await t.test("Admin Delete 2: All admin resource APIs export exactly one named DELETE handler", () => {
    for (const route of ["/api/quotes", "/api/designs", "/api/enquiries", "/api/products"]) {
      const exportCheck = checkRouteExport(route, "DELETE");
      assert(exportCheck.valid, `${route} must export DELETE handler: ${exportCheck.reason}`);
      const source = fs.readFileSync(exportCheck.filePath, "utf-8");
      const matches = source.match(/export\s+(?:async\s+)?function\s+DELETE\b/g) || [];
      assert(matches.length === 1, `${route} must declare DELETE exactly once, found ${matches.length}`);
    }
  });

  await t.test("Admin Delete 3: Shared admin auth helper guards DELETE endpoints", () => {
    const authInspector = inspectFile(ADMIN_AUTH_HELPER);
    assert(authInspector !== null, "src/lib/admin-auth.ts must exist");
    assert(
      authInspector.containsText("verifyAdminSession") &&
      authInspector.containsText("executeAdminDelete") &&
      authInspector.containsText("status: 401"),
      "Admin auth helper must verify session cookies and return 401 when unauthenticated"
    );

    const productsInspector = inspectFile(PRODUCTS_API);
    assert(
      productsInspector.containsText("verifyAdminSession") && productsInspector.containsText("401"),
      "/api/products must check verifyAdminSession and reject unauthenticated requests with 401"
    );
  });

  await t.test("Admin Delete 4: Deleting designs also cleans up linked Asset records", () => {
    const designsInspector = inspectFile(DESIGNS_API);
    assert(designsInspector !== null, "Designs API route must exist");
    assert(
      designsInspector.containsText("Asset.deleteMany"),
      "Deleting a design must clean up linked Asset documents"
    );
  });

  await t.test("Admin Delete 5: Admin panel exposes delete actions, blank image removal, and confirmation modal", () => {
    const adminInspector = inspectFile(ADMIN_PAGE);
    assert(adminInspector !== null, "Admin page must exist");

    assert(
      adminInspector.containsText("handleConfirmDelete") &&
      adminInspector.containsText("Confirm Permanent Deletion"),
      "Admin panel must wire a confirmation modal before permanent deletion"
    );
    assert(
      adminInspector.containsText('kind: "quote"') &&
      adminInspector.containsText('kind: "design"') &&
      adminInspector.containsText('kind: "enquiry"') &&
      adminInspector.containsText('kind: "product"') &&
      adminInspector.containsText('kind: "bulk"'),
      "Admin panel must support deleting quotes, designs, enquiries, products, and bulk clear actions"
    );
    assert(
      adminInspector.containsText('setFrontBlankUrl("")') &&
      adminInspector.containsText('setBackBlankUrl("")'),
      "Blank image modal must allow removing front and back blank photos"
    );
  });
}
