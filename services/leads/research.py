"""Local research only. Never imports the Sheets, webhook or mail transport."""
import argparse
import json
import logging
import os
import sys

from discovery import discover_companies
from contacts import find_contacts
from pitches import generate_pitch


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="action", required=True)
    discovery = sub.add_parser("discover")
    where = discovery.add_mutually_exclusive_group(required=True)
    where.add_argument("--pincode")
    where.add_argument("--complex")
    enrich = sub.add_parser("coverage")
    enrich.add_argument("company")
    enrich.add_argument("domain")
    draft = sub.add_parser("draft")
    draft.add_argument("company")
    draft.add_argument("role")
    args = parser.parse_args()
    logging.disable(logging.CRITICAL)
    if args.action == "discover":
        if not os.getenv("GOOGLE_MAPS_API_KEY"):
            parser.error("Discovery requires GOOGLE_MAPS_API_KEY.")
        if args.pincode and (len(args.pincode) != 6 or not args.pincode.isdigit()):
            parser.error("Expected a six-digit pincode.")
        results = discover_companies(pincode=args.pincode, complex_name=args.complex)
        rows = results['companies']
        if not rows:
            parser.error("No results. Check the location and provider availability.")
        return [{k: c.get(k) for k in ("name", "domain", "tier", "industry")} for c in rows]
    if args.action == "coverage":
        if not (os.getenv("APOLLO_API_KEY") or os.getenv("HUNTER_API_KEY")):
            parser.error("Coverage requires an enrichment provider.")
        contacts = find_contacts(args.company, args.domain)
        return {"qualifying_contacts": len(contacts), "limit": 3,
                "note": "A zero can also indicate provider unavailability."}
    return generate_pitch("Team", args.role, args.company)


if __name__ == "__main__":
    try:
        print(json.dumps(main(), ensure_ascii=False, indent=2))
    except Exception as error:
        sys.exit(f"Research unavailable ({type(error).__name__}). Check provider settings.")
